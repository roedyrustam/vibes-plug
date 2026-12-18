#!/usr/bin/env node
/**
 * Kubernetes & GitOps Manifest Security Auditor (Pod Security Standards: restricted)
 * Checks YAML manifests for :latest tags, privileged containers, missing non-root/RO rootfs,
 * missing resource limits, and plaintext kind: Secret payloads.
 *
 * Usage: node skills/kubernetes-gitops-platform-expert/scripts/k8s-manifest-audit.mjs <manifest.yaml|dir> [--json]
 */

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const targetPath = path.resolve(args.find((a) => !a.startsWith('-')) || 'k8s');

export function auditK8sManifest(content, fileName = 'manifest.yaml') {
  const findings = [];
  const docs = content.split(/^---\s*$/m).filter((d) => d.trim().length > 0);

  for (const doc of docs) {
    const kindMatch = doc.match(/^\s*kind:\s*([A-Za-z0-9_]+)/m);
    const kind = kindMatch ? kindMatch[1] : 'Unknown';

    if (kind === 'Secret' && /^\s*(?:stringData|data):/m.test(doc)) {
      findings.push({
        severity: 'HIGH',
        rule: 'K8S-001',
        file: fileName,
        message: 'Plaintext kind: Secret manifest detected in Git. Migrate to ExternalSecret (ESO) or SealedSecrets.'
      });
    }

    const imageMatches = [...doc.matchAll(/^\s*image:\s*["']?([^\s"'#]+)["']?/gm)];
    for (const m of imageMatches) {
      const img = m[1];
      if (/:latest$/i.test(img) || (!img.includes(':') && !img.includes('@sha256:'))) {
        findings.push({
          severity: 'HIGH',
          rule: 'K8S-002',
          file: fileName,
          message: `Mutable or :latest container image "${img}". Pin to an immutable version or @sha256 digest.`
        });
      }
    }

    if (/^\s*privileged:\s*true\b/m.test(doc)) {
      findings.push({
        severity: 'HIGH',
        rule: 'K8S-003',
        file: fileName,
        message: `Privileged container detected in ${kind}. Remove privileged: true to satisfy restricted PSS.`
      });
    }

    if (['Deployment', 'StatefulSet', 'DaemonSet', 'Job', 'CronJob', 'Pod'].includes(kind)) {
      if (!/^\s*runAsNonRoot:\s*true\b/m.test(doc)) {
        findings.push({
          severity: 'HIGH',
          rule: 'K8S-004',
          file: fileName,
          message: `${kind} missing securityContext.runAsNonRoot: true.`
        });
      }
      if (!/^\s*readOnlyRootFilesystem:\s*true\b/m.test(doc)) {
        findings.push({
          severity: 'MEDIUM',
          rule: 'K8S-005',
          file: fileName,
          message: `${kind} missing securityContext.readOnlyRootFilesystem: true.`
        });
      }
      if (!/^\s*limits:/m.test(doc)) {
        findings.push({
          severity: 'MEDIUM',
          rule: 'K8S-006',
          file: fileName,
          message: `${kind} missing explicit resources.limits (CPU/memory QoS guard).`
        });
      }
    }
  }

  return findings;
}

function collectYamlFiles(entryPath, out = []) {
  const stat = fs.statSync(entryPath);
  if (stat.isFile()) {
    if (/\.(ya?ml)$/i.test(entryPath)) out.push(entryPath);
    return out;
  }
  for (const item of fs.readdirSync(entryPath, { withFileTypes: true })) {
    if (item.name.startsWith('.') || item.name === 'node_modules') continue;
    collectYamlFiles(path.join(entryPath, item.name), out);
  }
  return out;
}

function main() {
  if (!fs.existsSync(targetPath)) {
    console.log(asJson ? JSON.stringify({ status: 'SKIP', targetPath, findings: [] }) : `⚠️  Path not found: ${targetPath}`);
    return;
  }
  const files = collectYamlFiles(targetPath);
  const findings = files.flatMap((f) => auditK8sManifest(fs.readFileSync(f, 'utf8'), path.relative(process.cwd(), f)));
  const highCount = findings.filter((f) => f.severity === 'HIGH').length;

  if (asJson) {
    console.log(JSON.stringify({ status: highCount > 0 ? 'FAIL' : 'PASS', filesScanned: files.length, findings }, null, 2));
  } else {
    console.log(`☸️  Kubernetes Manifest Audit (${files.length} YAML file(s))`);
    for (const f of findings) console.log(`   [${f.severity}] ${f.rule} (${f.file}): ${f.message}`);
    if (findings.length === 0) console.log('✅ All Kubernetes manifests passed restricted Pod Security & GitOps checks.');
  }
  if (highCount > 0) process.exitCode = 1;
}

if (process.argv[1] && (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}` || process.argv[1].endsWith('k8s-manifest-audit.mjs'))) {
  main();
}
