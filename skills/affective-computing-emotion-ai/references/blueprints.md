# affective-computing-emotion-ai — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: Blueprint 1: Multimodal Telemetry & Affective Engine (`engine/affective-engine.ts`)

```typescript
export interface AcousticFeatures {
  pitchMeanHz: number;
  pitchVariance: number;
  speechRateWpm: number;
  pauseRatio: number; // 0.0 to 1.0 (silence vs speech)
  energyRms: number;
}

export interface AffectVector {
  valence: number; // -1.0 to +1.0
  arousal: number; // -1.0 to +1.0
  confidence: number; // 0.0 to 1.0
  dominantState: 'agitated' | 'fatigued' | 'calm' | 'delighted';
}

export interface UIAdaptationContract {
  theme: 'calm-slate' | 'high-contrast-focus' | 'vibrant-standard';
  layoutDensity: 'compact-single' | 'balanced' | 'exploratory-multi';
  animationSpringDamping: number; // Higher damping = less bounce/calmer
  speechPacingMultiplier: number; // 0.8 = slower agent speech
}

export class AffectiveEngine {
  public static computeAffectVector(features: AcousticFeatures): AffectVector {
    // Arousal correlates with pitch variance, speech rate, and energy RMS
    const rawArousal =
      (features.pitchVariance / 50) * 0.4 +
      ((features.speechRateWpm - 140) / 60) * 0.3 +
      (features.energyRms - 0.5) * 0.3;
    const arousal = Math.max(-1.0, Math.min(1.0, rawArousal));

    // Valence negatively correlates with excessive pause ratio and erratic jitter
    const rawValence = 0.5 - features.pauseRatio * 0.8 - (features.pitchVariance > 60 ? 0.3 : 0);
    const valence = Math.max(-1.0, Math.min(1.0, rawValence));

    let dominantState: AffectVector['dominantState'] = 'calm';
    if (arousal > 0.3 && valence < -0.1) dominantState = 'agitated';
    else if (arousal < -0.2 && valence < 0.1) dominantState = 'fatigued';
    else if (arousal > 0.2 && valence > 0.2) dominantState = 'delighted';

    return {
      valence: Number(valence.toFixed(2)),
      arousal: Number(arousal.toFixed(2)),
      confidence: 0.92,
      dominantState,
    };
  }

  public static deriveUIContract(affect: AffectVector): UIAdaptationContract {
    // Frustrated / Agitated User
    if (affect.dominantState === 'agitated') {
      return {
        theme: 'calm-slate',
        layoutDensity: 'compact-single',
        animationSpringDamping: 45, // Zero bounce, instant crispness
        speechPacingMultiplier: 0.85, // Slower, deeper conversational cadence
      };
    }

    // Fatigued / Confused User
    if (affect.dominantState === 'fatigued') {
      return {
        theme: 'high-contrast-focus',
        layoutDensity: 'compact-single',
        animationSpringDamping: 35,
        speechPacingMultiplier: 0.9,
      };
    }

    // Delighted / Exploratory User
    if (affect.dominantState === 'delighted') {
      return {
        theme: 'vibrant-standard',
        layoutDensity: 'exploratory-multi',
        animationSpringDamping: 22,
        speechPacingMultiplier: 1.05,
      };
    }

    // Default Balanced Baseline
    return {
      theme: 'vibrant-standard',
      layoutDensity: 'balanced',
      animationSpringDamping: 28,
      speechPacingMultiplier: 1.0,
    };
  }
}
```

<a name="blueprint-2"></a>
## Blueprint 2: Blueprint 2: Gemini Multimodal Live Audio Stream Processor (`engine/gemini-live-affect.ts`)

```typescript
import { GoogleGenAI } from '@google/genai';
import { AffectiveEngine, AffectVector } from './affective-engine';

export class GeminiLiveAffectProcessor {
  private ai: GoogleGenAI;

  constructor(apiKey: string) {
    this.ai = new GoogleGenAI({ apiKey });
  }

  public async createEmpathicLiveSession(onAffectCalculated: (affect: AffectVector) => void) {
    const sessionConfig = {
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Puck' },
          },
        },
      },
      systemInstruction: [
        'You are an empathic, emotionally attuned system sentinel.',
        'Analyze user pitch variability, cadence, and breathiness from raw audio frames.',
        'Continuously emit JSON markers containing estimated valence and arousal coordinates.',
        'If the user sounds agitated, adopt a grounding, calm, low-frequency tone with shorter sentences.',
      ].join('\n'),
    };

    // Availability Fallback Invariant: Gemini 4 Argon -> Gemini 3.8 Flash
    try {
      return await this.ai.models.createWebsocketSession({
        model: 'gemini-4-argon',
        config: sessionConfig,
      });
    } catch {
      return await this.ai.models.createWebsocketSession({
        model: 'gemini-3.8-flash',
        config: sessionConfig,
      });
    }
  }
}
```

<a name="blueprint-3"></a>
## Blueprint 3: Blueprint 3: Adaptive Generative UI Container (`components/affective/adaptive-container.tsx`)

```tsx
'use client';

import React, { useMemo } from 'react';
import { AffectiveEngine, AffectVector } from '../../engine/affective-engine';

interface AdaptiveContainerProps {
  affect: AffectVector;
  children: React.ReactNode;
}

export function AdaptiveContainer({ affect, children }: AdaptiveContainerProps) {
  const adaptation = useMemo(() => AffectiveEngine.deriveUIContract(affect), [affect]);

  const themeClasses = {
    'calm-slate': 'bg-slate-950 text-slate-100 border-slate-800',
    'high-contrast-focus': 'bg-black text-neutral-50 border-neutral-700',
    'vibrant-standard': 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-50 border-neutral-200/80 dark:border-neutral-800',
  }[adaptation.theme];

  return (
    <div
      role="region"
      aria-live="polite"
      className={`min-h-[400px] w-full p-6 rounded-2xl border transition-colors duration-500 ease-out shadow-xs ${themeClasses}`}
    >
      {/* Telemetry Indicator */}
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-inherit opacity-75">
        <div className="flex items-center gap-2">
          <div
            className={`w-2 h-2 rounded-full ${
              affect.dominantState === 'agitated'
                ? 'bg-rose-500 animate-ping'
                : affect.dominantState === 'fatigued'
                ? 'bg-amber-500'
                : 'bg-emerald-500'
            }`}
          />
          <span className="text-[11px] font-semibold uppercase tracking-wider">
            Cognitive State: {affect.dominantState}
          </span>
        </div>
        <div className="text-[11px] font-mono tabular-nums">
          V: {affect.valence > 0 ? `+${affect.valence}` : affect.valence} | A: {affect.arousal > 0 ? `+${affect.arousal}` : affect.arousal}
        </div>
      </div>

      {/* Main Content Area with Adaptive Density */}
      <div className={adaptation.layoutDensity === 'compact-single' ? 'max-w-xl mx-auto' : 'w-full'}>
        {children}
      </div>
    </div>
  );
}
```

<a name="blueprint-4"></a>
## Blueprint 4: Core Architectural Topologies

```
┌────────────────────────────────────────────────────────────────────────┐
│                   AFFECTIVE EMOTION AI PIPELINE                        │
├────────────────────────────────────────────────────────────────────────┤
│ 1. Raw Multimodal Input (PCM Audio Stream & Video Frames)              │
│                                  │                                     │
│                                  ▼                                     │
│ 2. Feature Extraction (Pitch Variance, Jitter, Shimmer, Pause Ratio)   │
│                                  │                                     │
│                                  ▼                                     │
│ 3. Russell 2D Circumplex Mapping: AffectVector(Valence, Arousal)       │
│                                  │                                     │
│        ┌─────────────────────────┼─────────────────────────┐           │
│        ▼                         ▼                         ▼           │
│  [High Stress / Agitated]   [Fatigued / Confused]     [Calm / Engaged] │
│  (A > 0.4, V < -0.2)        (A < -0.3, V < 0.1)       (A ~ 0.0, V > 0) │
│        │                         │                         │           │
│        ▼                         ▼                         ▼           │
│ 4. Adaptive Morphing        4. High-Contrast Focus    4. Rich Dynamic  │
│    • Collapse to 1 CTA         • Enlarge Typo (+20%)     • Exploratory │
│    • Soften Animations         • Direct Hints            • Multi-Tab   │
│    • Lower Agent Pitch         • Slow Pacing             • Live Charts │
└────────────────────────────────────────────────────────────────────────┘
```
