# feature-flag-analytics-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: Zero-Flicker Server Component Pattern (Next.js 16 / PostHog)

```typescript
// src/lib/posthog-server.ts
import { PostHog } from 'posthog-node';

let posthogClient: PostHog | null = null;

export function getPostHogServer(): PostHog {
  if (!posthogClient) {
    posthogClient = new PostHog(process.env.POSTHOG_API_KEY!, {
      host: process.env.POSTHOG_HOST || 'https://us.i.posthog.com',
      flushAt: 1,
      flushInterval: 0,
    });
  }
  return posthogClient;
}

// src/app/dashboard/page.tsx (React Server Component)
import { getPostHogServer } from '@/lib/posthog-server';
import { getCurrentUser } from '@/lib/auth';
import { ModernDashboard } from '@/components/dashboard/ModernDashboard';
import { LegacyDashboard } from '@/components/dashboard/LegacyDashboard';

export default async function DashboardPage() {
  const user = await getCurrentUser();
  const posthog = getPostHogServer();

  // Evaluated on the server: zero layout shift, zero client-side flicker
  const isV2Enabled = await posthog.isFeatureEnabled('modern-dashboard-v2', user.id, {
    personProperties: { tier: user.subscriptionTier, region: user.region },
  });

  return isV2Enabled ? <ModernDashboard user={user} /> : <LegacyDashboard user={user} />;
}
```

<a name="blueprint-2"></a>
## Blueprint 2: Client-Side Integration & Tracking (React 19)

```tsx
// src/components/checkout/CheckoutCTA.tsx
'use client';

import { useFeatureFlagVariantKey } from 'posthog-js/react';
import posthog from 'posthog-js';

export function CheckoutCTA({ orderTotal }: { orderTotal: number }) {
  const variant = useFeatureFlagVariantKey('checkout-cta-variant') || 'control';

  const handleClick = () => {
    posthog.capture('checkout_button_clicked', {
      variant,
      order_total: orderTotal,
      currency: 'USD',
    });
  };

  return (
    <button
      onClick={handleClick}
      className={`rounded-lg px-6 py-3 font-semibold transition ${
        variant === 'emerald-glow'
          ? 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-sm'
          : 'bg-slate-900 text-white hover:bg-slate-800'
      }`}
    >
      {variant === 'emerald-glow' ? 'Complete Secure Checkout' : 'Pay Now'}
    </button>
  );
}
```

<a name="blueprint-3"></a>
## Blueprint 3: Blueprint 3

```typescript
// src/lib/flags/deterministic-bucketer.ts
import crypto from 'node:crypto';

export interface RolloutFlagConfig {
  readonly key: string;
  readonly enabled: boolean;
  readonly rolloutPercentage: number; // 0 to 100
  readonly allowlistUserIds?: ReadonlySet<string>;
}

export function computeDeterministicBucket(flagKey: string, distinctId: string): number {
  const digest = crypto.createHash('sha256').update(`${flagKey}:${distinctId}`, 'utf8').digest();
  const uint32 = digest.readUInt32BE(0);
  return uint32 % 100;
}

export function evaluateRolloutFlag(config: RolloutFlagConfig, distinctId: string): boolean {
  if (!config.enabled) return false;
  if (config.allowlistUserIds?.has(distinctId)) return true;
  if (config.rolloutPercentage >= 100) return true;
  if (config.rolloutPercentage <= 0) return false;

  const userBucket = computeDeterministicBucket(config.key, distinctId);
  return userBucket < config.rolloutPercentage;
}
```

<a name="blueprint-4"></a>
## Blueprint 4: Stale Feature-Flag Expiration & Tech-Debt Gate Auditor (TypeScript)

```typescript
// src/lib/flags/flag-debt-auditor.ts
export interface RegisteredFeatureFlag {
  readonly key: string;
  readonly ownerTeam: string;
  readonly createdAtIso: string;
  readonly expiresAtIso: string;
  readonly lifecycle: 'temporary-experiment' | 'canary-rollout' | 'permanent-killswitch';
}

export function auditStaleFeatureFlags(
  registry: readonly RegisteredFeatureFlag[],
  nowMs = Date.now()
): { expiredFlags: string[]; healthyCount: number } {
  const expiredFlags: string[] = [];

  for (const flag of registry) {
    if (flag.lifecycle === 'permanent-killswitch') continue;
    const expiryTime = Date.parse(flag.expiresAtIso);
    if (Number.isNaN(expiryTime) || expiryTime < nowMs) {
      expiredFlags.push(`${flag.key} (owner: ${flag.ownerTeam}, expired: ${flag.expiresAtIso})`);
    }
  }

  return {
    expiredFlags,
    healthyCount: registry.length - expiredFlags.length,
  };
}
```
