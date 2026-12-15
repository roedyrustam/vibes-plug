# api-gateway-proxy-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: Level 1: Production Caddyfile (Automatic TLS + WebSocket/SSE Proxying)

```caddyfile
# /etc/caddy/Caddyfile
api.vibesplug.internal {
    # Modern TLS 1.3 enforcement
    tls admin@vibesplug.internal

    # Global compression
    encode zstd gzip

    # Security Headers
    header {
        Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"
        X-Content-Type-Options "nosniff"
        X-Frame-Options "DENY"
        Referrer-Policy "strict-origin-when-cross-origin"
    }

    # Route 1: Auth Service (Rate limited)
    handle /v1/auth/* {
        reverse_proxy localhost:4001 {
            header_up X-Real-IP {remote_host}
            header_up X-Forwarded-Proto {scheme}
        }
    }

    # Route 2: Streaming Real-time SSE / WebSockets (Buffer disabled)
    handle /v1/ai/stream* {
        reverse_proxy localhost:4002 {
            flush_interval -1
            header_up Connection "upgrade"
            header_up Upgrade {http.request.header.Upgrade}
        }
    }

    # Route 3: Default Core Microservice Pool (Round-Robin Load Balanced)
    handle /v1/* {
        reverse_proxy localhost:5001 localhost:5002 {
            lb_policy round_robin
            lb_try_duration 2s
            fail_duration 10s
            max_fails 3
        }
    }
}
```

<a name="blueprint-2"></a>
## Blueprint 2: Level 2: High-Performance NGINX Reverse Proxy for AI Streaming & SSE

```nginx
# /etc/nginx/conf.d/api_gateway.conf
upstream backend_nodes {
    server 127.0.0.1:3001 max_fails=3 fail_timeout=10s;
    server 127.0.0.1:3002 max_fails=3 fail_timeout=10s;
    keepalive 64;
}

server {
    listen 443 ssl http2;
    server_name api.vibesplug.internal;

    ssl_certificate /etc/ssl/certs/bundle.crt;
    ssl_certificate_key /etc/ssl/private/privkey.key;
    ssl_protocols TLSv1.2 TLSv1.3;

    # Crucial for SSE & LLM Streaming: disable proxy buffering and set long timeouts
    location /v1/stream {
        proxy_pass http://backend_nodes;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        proxy_buffering off;
        proxy_cache off;
        chunked_transfer_encoding on;
        proxy_read_timeout 600s;
        proxy_send_timeout 600s;
    }
}
```

<a name="blueprint-3"></a>
## Blueprint 3: Blueprint 3

```yaml
# kong.yaml
_format_version: "3.0"
_transform: true

upstreams:
  - name: core-api-upstream
    algorithm: consistent-hashing
    hash_on: header
    hash_on_header: x-tenant-id
    healthchecks:
      active:
        http_path: /healthz
        healthy:
          interval: 5
          successes: 2
        unhealthy:
          interval: 5
          http_failures: 3
          timeouts: 2
    targets:
      - target: api-stable.internal:3000
        weight: 90
      - target: api-canary.internal:3000
        weight: 10

services:
  - name: core-api-service
    host: core-api-upstream
    port: 3000
    protocol: http
    connect_timeout: 3000
    read_timeout: 60000
    write_timeout: 60000
    routes:
      - name: v1-api-route
        paths:
          - /v1
        strip_path: false
        protocols:
          - https
    plugins:
      - name: rate-limiting
        config:
          minute: 300
          policy: redis
          hide_client_headers: false
      - name: correlation-id
        config:
          header_name: x-request-id
          generator: uuid#counter
          echo_downstream: true
```

<a name="blueprint-4"></a>
## Blueprint 4: Blueprint 4

```typescript
// src/lib/gateway/trusted-client-ip.ts
export function extractTrustedClientIp(
  xForwardedForHeader: string | null | undefined,
  directSocketIp: string,
  trustedProxyIps: ReadonlySet<string>
): string {
  if (!trustedProxyIps.has(directSocketIp) || !xForwardedForHeader) {
    return directSocketIp;
  }

  const hops = xForwardedForHeader
    .split(',')
    .map((ip) => ip.trim())
    .filter((ip) => ip.length > 0);

  for (let i = hops.length - 1; i >= 0; i--) {
    const candidateIp = hops[i];
    if (!trustedProxyIps.has(candidateIp)) {
      return candidateIp;
    }
  }

  return hops[0] || directSocketIp;
}
```
