# ephemeral-generative-ui-architect — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: Blueprint 1: Progressive Server-Streamed RSC Dashboard (`app/actions/stream-dashboard.tsx`)

```tsx
'use server';

import { createStreamableUI, createStreamableValue } from 'ai/rsc';
import { google } from '@ai-sdk/google';
import { streamUI } from 'ai/rsc';
import { z } from 'zod';
import React from 'react';

interface MetricPayload {
  label: string;
  value: number;
  change: number;
  currency: string;
}

export async function streamFinancialAnalysis(ticker: string) {
  const ui = createStreamableUI(
    <div className="w-full p-4 border border-neutral-200/80 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 shadow-xs animate-pulse">
      <div className="h-4 w-28 bg-neutral-200 dark:bg-neutral-800 rounded-md mb-3" />
      <div className="h-8 w-44 bg-neutral-200 dark:bg-neutral-800 rounded-md mb-4" />
      <div className="h-24 w-full bg-neutral-100 dark:bg-neutral-800/50 rounded-lg" />
    </div>
  );

  const metricStream = createStreamableValue<MetricPayload>({
    label: ticker.toUpperCase(),
    value: 0,
    change: 0,
    currency: 'USD',
  });

  (async () => {
    try {
      // Simulate sub-millisecond data retrieval
      metricStream.update({ label: ticker.toUpperCase(), value: 142.50, change: 1.25, currency: 'USD' });
      await new Promise(resolve => setTimeout(resolve, 300));

      metricStream.update({ label: ticker.toUpperCase(), value: 144.80, change: 2.85, currency: 'USD' });
      await new Promise(resolve => setTimeout(resolve, 400));

      metricStream.done({ label: ticker.toUpperCase(), value: 145.20, change: 3.12, currency: 'USD' });

      ui.done(
        <div className="w-full border border-neutral-200/80 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-neutral-100 dark:border-neutral-800/60 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Market Telemetry
              </span>
              <h3 className="text-base font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
                {ticker.toUpperCase()} Equity Overview
              </h3>
            </div>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/50">
              Live Feed
            </span>
          </div>

          <div className="p-4 grid grid-cols-2 gap-4">
            <div className="p-3 bg-neutral-50 dark:bg-neutral-800/40 rounded-lg border border-neutral-200/60 dark:border-neutral-800">
              <span className="text-xs text-neutral-500 dark:text-neutral-400 block mb-1">Spot Price</span>
              <div className="text-xl font-bold font-mono tracking-tight text-neutral-900 dark:text-neutral-50 tabular-nums">
                $145.20
              </div>
            </div>
            <div className="p-3 bg-neutral-50 dark:bg-neutral-800/40 rounded-lg border border-neutral-200/60 dark:border-neutral-800">
              <span className="text-xs text-neutral-500 dark:text-neutral-400 block mb-1">24h Alpha</span>
              <div className="text-xl font-bold font-mono tracking-tight text-emerald-600 dark:text-emerald-400 tabular-nums">
                +3.12%
              </div>
            </div>
          </div>

          <div className="px-4 py-3 bg-neutral-50/50 dark:bg-neutral-800/20 border-t border-neutral-100 dark:border-neutral-800/60 flex justify-end">
            <button
              type="button"
              className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-neutral-700 dark:text-neutral-200 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-lg shadow-2xs hover:bg-neutral-50 dark:hover:bg-neutral-700 transition-colors focus:outline-hidden focus:ring-2 focus:ring-neutral-900 dark:focus:ring-neutral-100"
            >
              Export Metrics
            </button>
          </div>
        </div>
      );
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Telemetry streaming failed';
      ui.done(
        <div className="p-4 border border-rose-200 dark:border-rose-900/50 bg-rose-50/50 dark:bg-rose-950/20 rounded-xl text-rose-700 dark:text-rose-400 text-xs">
          <strong>Telemetry Error:</strong> {message}
        </div>
      );
    }
  })();

  return { ui: ui.value, metrics: metricStream.value };
}
```

<a name="blueprint-2"></a>
## Blueprint 2: Blueprint 2: Client-Side Tool Invocation Registry & Component Dispatcher (`components/ephemeral/tool-registry.tsx`)

```tsx
'use client';

import React from 'react';
import { WidgetErrorBoundary } from './widget-error-boundary';

interface ToolInvocation {
  toolCallId: string;
  toolName: string;
  args: Record<string, unknown>;
  state: 'call' | 'result';
  result?: unknown;
}

interface RegistryProps {
  invocation: ToolInvocation;
  onActionSubmit?: (actionName: string, payload: Record<string, unknown>) => Promise<void>;
}

// 1. Shimmering Skeleton for Pending Tool Execution
function ToolExecutionSkeleton({ toolName }: { toolName: string }) {
  return (
    <div
      role="region"
      aria-live="polite"
      aria-busy="true"
      className="w-full my-3 p-4 border border-neutral-200/80 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 shadow-xs"
    >
      <div className="flex items-center gap-2 mb-3">
        <div className="w-2 h-2 rounded-full bg-neutral-400 animate-ping" />
        <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
          Synthesizing Interface: {toolName}
        </span>
      </div>
      <div className="space-y-2">
        <div className="h-4 w-3/4 bg-neutral-100 dark:bg-neutral-800 rounded-md animate-pulse" />
        <div className="h-10 w-full bg-neutral-100 dark:bg-neutral-800 rounded-lg animate-pulse" />
      </div>
    </div>
  );
}

// 2. Concrete Interactive Tool: Seat Picker Widget
function FlightSeatPickerWidget({
  data,
  onSelectSeat,
}: {
  data: { flightNumber: string; route: string; availableSeats: string[]; basePrice: number };
  onSelectSeat?: (seat: string) => void;
}) {
  const [selected, setSelected] = React.useState<string | null>(null);

  const handleConfirm = () => {
    if (selected && onSelectSeat) {
      onSelectSeat(selected);
    }
  };

  return (
    <div className="w-full my-3 border border-neutral-200/80 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 shadow-xs overflow-hidden">
      <div className="p-4 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            Interactive Selector
          </span>
          <h4 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
            Flight {data.flightNumber} ({data.route})
          </h4>
        </div>
        <span className="text-xs font-mono font-medium text-neutral-700 dark:text-neutral-300 tabular-nums">
          From ${data.basePrice}
        </span>
      </div>

      <div className="p-4">
        <span className="text-xs text-neutral-500 dark:text-neutral-400 block mb-2">Select Preferred Seat:</span>
        <div className="grid grid-cols-4 gap-2">
          {data.availableSeats.map((seat) => (
            <button
              key={seat}
              type="button"
              onClick={() => setSelected(seat)}
              className={`py-2 px-3 text-xs font-mono font-medium rounded-lg border transition-all ${
                selected === seat
                  ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 border-transparent shadow-xs'
                  : 'bg-neutral-50 dark:bg-neutral-800/60 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-700 hover:border-neutral-300 dark:hover:border-neutral-600'
              }`}
            >
              {seat}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 py-3 bg-neutral-50/50 dark:bg-neutral-800/20 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
        <span className="text-xs text-neutral-500 dark:text-neutral-400">
          Selected: <strong className="font-mono text-neutral-900 dark:text-neutral-100">{selected || 'None'}</strong>
        </span>
        <button
          type="button"
          disabled={!selected}
          onClick={handleConfirm}
          className="px-3.5 py-1.5 text-xs font-medium text-white bg-neutral-900 dark:bg-neutral-100 dark:text-neutral-900 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors shadow-2xs"
        >
          Confirm Seat Choice
        </button>
      </div>
    </div>
  );
}

// 3. Central Dispatcher
export function ToolRegistryDispatcher({ invocation, onActionSubmit }: RegistryProps) {
  if (invocation.state === 'call') {
    return <ToolExecutionSkeleton toolName={invocation.toolName} />;
  }

  return (
    <WidgetErrorBoundary toolName={invocation.toolName}>
      {invocation.toolName === 'pickFlightSeat' && (
        <FlightSeatPickerWidget
          data={invocation.result as { flightNumber: string; route: string; availableSeats: string[]; basePrice: number }}
          onSelectSeat={(seat) => onActionSubmit?.('confirmSeat', { seat, flightNumber: (invocation.args as { flightNumber?: string }).flightNumber })}
        />
      )}
    </WidgetErrorBoundary>
  );
}
```

<a name="blueprint-3"></a>
## Blueprint 3: Blueprint 3: Self-Healing Error Boundary Sandbox (`components/ephemeral/widget-error-boundary.tsx`)

```tsx
'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  toolName: string;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class WidgetErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error.message };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(`[Ephemeral-UI] Failed rendering widget '${this.props.toolName}':`, error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="my-3 p-4 border border-amber-200/80 dark:border-amber-900/50 bg-amber-50/40 dark:bg-amber-950/20 rounded-xl"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
              Widget Rendering Fallback
            </span>
            <span className="text-[11px] font-mono text-amber-600/80 dark:text-amber-400/80">
              {this.props.toolName}
            </span>
          </div>
          <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed mb-3">
            The AI-synthesized interface encountered a runtime schema mismatch: {this.state.errorMessage}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, errorMessage: '' })}
              className="px-2.5 py-1 text-xs font-medium bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200 rounded-md hover:bg-amber-200 dark:hover:bg-amber-800/60 transition-colors"
            >
              Retry Render
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
```

<a name="blueprint-4"></a>
## Blueprint 4: Blueprint 4: Multi-Slot Adaptive Grid Container (`components/ephemeral/multi-widget-grid.tsx`)

```tsx
'use client';

import React from 'react';

export type LayoutArchetype = 'single-card' | 'split-master' | 'dashboard-3col' | 'timeline-feed';

interface MultiWidgetGridProps {
  archetype: LayoutArchetype;
  headerSlot?: React.ReactNode;
  primarySlot: React.ReactNode;
  secondarySlot?: React.ReactNode;
  actionSlot?: React.ReactNode;
}

export function MultiWidgetGrid({
  archetype,
  headerSlot,
  primarySlot,
  secondarySlot,
  actionSlot,
}: MultiWidgetGridProps) {
  return (
    <section className="w-full my-4 flex flex-col gap-3">
      {headerSlot && <div className="w-full">{headerSlot}</div>}

      {archetype === 'single-card' && (
        <div className="w-full">{primarySlot}</div>
      )}

      {archetype === 'split-master' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 w-full">
          <div className="md:col-span-7">{primarySlot}</div>
          <div className="md:col-span-5">{secondarySlot}</div>
        </div>
      )}

      {archetype === 'dashboard-3col' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 w-full">
          <div className="col-span-1">{primarySlot}</div>
          <div className="col-span-1">{secondarySlot}</div>
          <div className="col-span-1">{actionSlot}</div>
        </div>
      )}

      {archetype === 'timeline-feed' && (
        <div className="w-full space-y-3 border-l-2 border-neutral-200 dark:border-neutral-800 pl-4">
          {primarySlot}
          {secondarySlot}
        </div>
      )}

      {actionSlot && archetype !== 'dashboard-3col' && (
        <div className="w-full pt-2 flex justify-end">{actionSlot}</div>
      )}
    </section>
  );
}
```

<a name="blueprint-5"></a>
## Blueprint 5: Core Architectural Topologies (The 5 Pillars)

```
┌────────────────────────────────────────────────────────────────────────┐
│                   TOPOLOGY FLOW: EPHEMERAL GENERATIVE UI              │
├────────────────────────────────────────────────────────────────────────┤
│ 1. LLM Tool Call ──► 2. Optimistic Skeleton (<WidgetSkeleton />)       │
│                      │                                                 │
│                      ▼                                                 │
│ 3. Progressive StreamableValue ──► 4. Fully Hydrated Interactive RSC   │
│                                    │                                   │
│                                    ▼                                   │
│ 5. User Interaction (Click/Slider) ──► 6. Typed Server Action Feedback │
│                                    │                                   │
│                                    ▼                                   │
│                                7. Next LLM Reasoning Turn (No Reload)  │
└────────────────────────────────────────────────────────────────────────┘
```
