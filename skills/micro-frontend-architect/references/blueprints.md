# micro-frontend-architect — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: 1. Vite / Module Federation 2.0 Config with Strict Singletons

```typescript
// apps/host-shell/vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { federation } from '@module-federation/vite';

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'host_shell',
      remotes: {
        billing_remote: {
          type: 'module',
          name: 'billing_remote',
          entry: process.env.VITE_BILLING_REMOTE_URL ?? 'http://localhost:5001/mf-manifest.json',
        },
      },
      shared: {
        react: { singleton: true, requiredVersion: '^19.0.0' },
        'react-dom': { singleton: true, requiredVersion: '^19.0.0' },
        '@tanstack/react-query': { singleton: true, requiredVersion: '^5.0.0' },
      },
    }),
  ],
  build: {
    target: 'chrome115',
  },
});
```

<a name="blueprint-2"></a>
## Blueprint 2: 2. Resilient Remote Loader with Fault-Isolated Error Boundary

```tsx
// apps/host-shell/src/components/RemoteSlot.tsx
import React, { Component, Suspense, type ReactNode } from 'react';

interface RemoteSlotProps {
  remoteName: string;
  children: ReactNode;
}

interface RemoteSlotState {
  hasError: boolean;
  errorMessage: string | null;
}

export class RemoteSlot extends Component<RemoteSlotProps, RemoteSlotState> {
  state: RemoteSlotState = { hasError: false, errorMessage: null };

  static getDerivedStateFromError(error: Error): RemoteSlotState {
    return { hasError: true, errorMessage: error.message };
  }

  private handleRetry = () => {
    this.setState({ hasError: false, errorMessage: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <section
          role="alert"
          className="rounded-xl border border-neutral-800 bg-neutral-950 p-6 text-neutral-200"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-amber-400">
            Module Unavailable: {this.props.remoteName}
          </p>
          <p className="mt-1 text-sm text-neutral-400">
            This micro-application failed to load ({this.state.errorMessage}). Other workspace modules remain active.
          </p>
          <button
            type="button"
            onClick={this.handleRetry}
            className="mt-4 rounded-lg border border-neutral-700 bg-neutral-900 px-3.5 py-1.5 text-xs font-medium text-neutral-100 hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            Reload Module
          </button>
        </section>
      );
    }

    return (
      <Suspense
        fallback={
          <div className="h-48 w-full animate-pulse rounded-xl border border-neutral-800 bg-neutral-900/50" />
        }
      >
        {this.props.children}
      </Suspense>
    );
  }
}
```

<a name="blueprint-3"></a>
## Blueprint 3: Blueprint 3

```typescript
// apps/host-shell/src/federation/runtime-loader.ts
export interface RemoteManifestEntry {
  readonly name: string;
  readonly entryUrl: string;
  readonly fallbackUrl?: string;
}

export async function verifyAndResolveRemoteEntry(entry: RemoteManifestEntry, timeoutMs = 2500): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(entry.entryUrl, {
      method: 'HEAD',
      signal: controller.signal,
    });
    if (response.ok) {
      return entry.entryUrl;
    }
    if (entry.fallbackUrl) {
      return entry.fallbackUrl;
    }
    throw new Error(`Remote ${entry.name} returned HTTP ${response.status}`);
  } catch (err) {
    if (entry.fallbackUrl) {
      return entry.fallbackUrl;
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}
```

<a name="blueprint-4"></a>
## Blueprint 4: 6. Web Component Shadow DOM Bridge for Framework-Agnostic Remotes

```typescript
// packages/mfe-bridge/src/shadow-mount.ts
export interface MicroAppLifecycle {
  mount: (container: HTMLElement, props: Record<string, unknown>) => void;
  unmount: (container: HTMLElement) => void;
}

export function registerMicroAppCustomElement(
  tagName: string,
  lifecycle: MicroAppLifecycle,
  scopedCssText: string
): void {
  if (customElements.get(tagName)) return;

  class MicroAppElement extends HTMLElement {
    private mountRoot: HTMLDivElement | null = null;

    connectedCallback(): void {
      const shadow = this.shadowRoot ?? this.attachShadow({ mode: 'open' });
      shadow.innerHTML = '';

      const styleEl = document.createElement('style');
      styleEl.textContent = scopedCssText;
      shadow.appendChild(styleEl);

      this.mountRoot = document.createElement('div');
      shadow.appendChild(this.mountRoot);

      lifecycle.mount(this.mountRoot, {
        tenantId: this.getAttribute('data-tenant-id') ?? '',
      });
    }

    disconnectedCallback(): void {
      if (this.mountRoot) {
        lifecycle.unmount(this.mountRoot);
        this.mountRoot = null;
      }
    }
  }

  customElements.define(tagName, MicroAppElement);
}
```

<a name="blueprint-5"></a>
## Blueprint 5: 3. Typed Cross-MFE Event Bus (Zero Coupled State)

```typescript
// packages/mfe-contracts/src/event-bus.ts
export interface MfeEventMap {
  'mfe:cart:item-added': { sku: string; quantity: number; priceMinor: number };
  'mfe:auth:tenant-switched': { tenantId: string; role: 'admin' | 'member' };
}

export function emitMfeEvent<K extends keyof MfeEventMap>(
  eventName: K,
  payload: MfeEventMap[K]
): void {
  window.dispatchEvent(new CustomEvent(eventName, { detail: payload }));
}

export function onMfeEvent<K extends keyof MfeEventMap>(
  eventName: K,
  handler: (payload: MfeEventMap[K]) => void
): () => void {
  const listener = (event: Event) => {
    const customEvent = event as CustomEvent<MfeEventMap[K]>;
    handler(customEvent.detail);
  };
  window.addEventListener(eventName, listener);
  return () => window.removeEventListener(eventName, listener);
}
```

<a name="blueprint-6"></a>
## Blueprint 6: Blueprint 6

```css
/* apps/host-shell/src/styles/layers.css */
@layer reset, design-tokens, mfe-analytics, mfe-billing, host-shell, host-overlays;

@layer design-tokens {
  :root {
    --surface-bg: #090a0f;
    --surface-border: #1e2029;
    --text-primary: #f3f4f6;
  }
}

@layer host-shell {
  .host-GlobalHeader {
    position: sticky;
    top: 0;
    z-index: 40;
    border-bottom: 1px solid var(--surface-border);
    background-color: var(--surface-bg);
  }
}
```
