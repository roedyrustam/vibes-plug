# kubernetes-gitops-platform-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: Blueprint 1

```yaml
# k8s/production/api-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: vibes-api
  namespace: production
  labels:
    app.kubernetes.io/name: vibes-api
    app.kubernetes.io/part-of: vibes-platform
spec:
  replicas: 3
  revisionHistoryLimit: 5
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app.kubernetes.io/name: vibes-api
  template:
    metadata:
      labels:
        app.kubernetes.io/name: vibes-api
    spec:
      automountServiceAccountToken: false
      securityContext:
        runAsNonRoot: true
        runAsUser: 65532
        runAsGroup: 65532
        fsGroup: 65532
        seccompProfile:
          type: RuntimeDefault
      topologySpreadConstraints:
        - maxSkew: 1
          topologyKey: topology.kubernetes.io/zone
          whenUnsatisfiable: DoNotSchedule
          labelSelector:
            matchLabels:
              app.kubernetes.io/name: vibes-api
      containers:
        - name: api
          image: ghcr.io/org/vibes-api@sha256:9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08
          ports:
            - name: http
              containerPort: 8080
              protocol: TCP
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities:
              drop: ["ALL"]
          resources:
            requests:
              cpu: "250m"
              memory: "512Mi"
            limits:
              cpu: "1000m"
              memory: "512Mi"
          readinessProbe:
            httpGet:
              path: /health/ready
              port: http
            initialDelaySeconds: 3
            periodSeconds: 5
          livenessProbe:
            httpGet:
              path: /health/live
              port: http
            initialDelaySeconds: 10
            periodSeconds: 10
---
apiVersion: keda.sh/v1alpha1
kind: ScaledObject
metadata:
  name: vibes-api-scaler
  namespace: production
spec:
  scaleTargetRef:
    name: vibes-api
  minReplicaCount: 3
  maxReplicaCount: 25
  cooldownPeriod: 120
  triggers:
    - type: prometheus
      metadata:
        serverAddress: http://prometheus-operated.monitoring.svc:9090
        metricName: http_requests_per_second
        threshold: "200"
        query: sum(rate(http_server_requests_seconds_count{service="vibes-api"}[1m]))
```

<a name="blueprint-2"></a>
## Blueprint 2: 3. Zero-Trust Cilium NetworkPolicy (Default-Deny + Explicit Allow)

```yaml
# k8s/production/cilium-network-policy.yaml
apiVersion: cilium.io/v2
kind: CiliumNetworkPolicy
metadata:
  name: vibes-api-zero-trust
  namespace: production
spec:
  endpointSelector:
    matchLabels:
      app.kubernetes.io/name: vibes-api
  ingress:
    - fromEndpoints:
        - matchLabels:
            io.kubernetes.pod.namespace: gateway-system
      toPorts:
        - ports:
            - port: "8080"
              protocol: TCP
  egress:
    - toEndpoints:
        - matchLabels:
            app.kubernetes.io/name: postgres-pooler
      toPorts:
        - ports:
            - port: "5432"
              protocol: TCP
    - toFQDNs:
        - matchName: "api.doku.com"
      toPorts:
        - ports:
            - port: "443"
              protocol: TCP
```

<a name="blueprint-3"></a>
## Blueprint 3: 5. Karpenter v1 NodePool & Consolidation Provisioner (`karpenter.sh/v1`)

```yaml
# k8s/platform/karpenter-nodepool.yaml
apiVersion: karpenter.sh/v1
kind: NodePool
metadata:
  name: general-compute
spec:
  template:
    metadata:
      labels:
        workload-tier: general
    spec:
      nodeClassRef:
        group: karpenter.k8s.aws
        kind: EC2NodeClass
        name: default-al2023
      expireAfter: 720h
      requirements:
        - key: kubernetes.io/arch
          operator: In
          values: ["amd64", "arm64"]
        - key: karpenter.sh/capacity-type
          operator: In
          values: ["on-demand", "spot"]
        - key: karpenter.k8s.aws/instance-category
          operator: In
          values: ["c", "m", "r"]
        - key: karpenter.k8s.aws/instance-generation
          operator: Gt
          values: ["6"]
  limits:
    cpu: "500"
    memory: 2000Gi
  disruption:
    consolidationPolicy: WhenEmptyOrUnderutilized
    consolidateAfter: 60s
    budgets:
      - nodes: "10%"
```

<a name="blueprint-4"></a>
## Blueprint 4: 6. Argo Rollouts Canary with Automated Prometheus SLO Analysis Gate

```yaml
# k8s/production/api-canary-rollout.yaml
apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: vibes-api
  namespace: production
spec:
  replicas: 6
  revisionHistoryLimit: 3
  selector:
    matchLabels:
      app.kubernetes.io/name: vibes-api
  template:
    metadata:
      labels:
        app.kubernetes.io/name: vibes-api
    spec:
      securityContext:
        runAsNonRoot: true
        runAsUser: 65532
        seccompProfile:
          type: RuntimeDefault
      containers:
        - name: api
          image: ghcr.io/org/vibes-api:1.8.0@sha256:9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities:
              drop: ["ALL"]
          resources:
            requests:
              cpu: "250m"
              memory: "512Mi"
            limits:
              cpu: "1000m"
              memory: "512Mi"
  strategy:
    canary:
      canaryService: vibes-api-canary
      stableService: vibes-api-primary
      steps:
        - setWeight: 10
        - pause: { duration: 2m }
        - analysis:
            templates:
              - templateName: http-slo-gate
        - setWeight: 50
        - pause: { duration: 3m }
        - analysis:
            templates:
              - templateName: http-slo-gate
---
apiVersion: argoproj.io/v1alpha1
kind: AnalysisTemplate
metadata:
  name: http-slo-gate
  namespace: production
spec:
  metrics:
    - name: success-rate
      interval: 30s
      count: 4
      successCondition: result[0] >= 0.995
      failureLimit: 1
      provider:
        prometheus:
          address: http://prometheus-operated.monitoring.svc:9090
          query: |
            sum(rate(http_server_requests_seconds_count{service="vibes-api-canary",status!~"5.."}[1m]))
            /
            sum(rate(http_server_requests_seconds_count{service="vibes-api-canary"}[1m]))
```

<a name="blueprint-5"></a>
## Blueprint 5: Blueprint 5

```yaml
# k8s/production/api-externalsecret-and-pdb.yaml
apiVersion: external-secrets.io/v1beta1
kind: ExternalSecret
metadata:
  name: vibes-api-runtime-secrets
  namespace: production
spec:
  refreshInterval: 15m
  secretStoreRef:
    name: infisical-cluster-store
    kind: ClusterSecretStore
  target:
    name: vibes-api-env
    creationPolicy: Owner
  data:
    - secretKey: DATABASE_URL
      remoteRef:
        key: /production/database/POOLER_URL
    - secretKey: DOKU_SECRET_KEY
      remoteRef:
        key: /production/payments/DOKU_SECRET_KEY
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: vibes-api-pdb
  namespace: production
spec:
  minAvailable: "75%"
  selector:
    matchLabels:
      app.kubernetes.io/name: vibes-api
```

<a name="blueprint-6"></a>
## Blueprint 6: 4. Kubernetes Gateway API HTTPRoute Canary & Traffic Split Manifest (YAML)

```yaml
# k8s/production/api-httproute-canary.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: vibes-api-traffic-split
  namespace: production
spec:
  parentRefs:
    - name: vibes-production-gateway
      namespace: gateway-system
  hostnames:
    - "api.vibes-platform.io"
  rules:
    - matches:
        - path:
            type: PathPrefix
            value: /v1
      backendRefs:
        - name: vibes-api-primary
          port: 8080
          weight: 90
        - name: vibes-api-canary
          port: 8080
          weight: 10
```
