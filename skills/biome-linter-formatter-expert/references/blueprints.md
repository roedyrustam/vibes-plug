# biome-linter-formatter-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: Production `biome.json` Configuration (v2.0 Standard)

```json
{
  "$schema": "https://biomejs.dev/schemas/2.0.0/schema.json",
  "vcs": {
    "enabled": true,
    "clientKind": "git",
    "useIgnoreFile": true
  },
  "files": {
    "ignoreUnknown": false,
    "includes": ["src/**/*", "scripts/**/*", "tests/**/*"]
  },
  "formatter": {
    "enabled": true,
    "formatWithErrors": false,
    "indentStyle": "space",
    "indentWidth": 2,
    "lineEnding": "lf",
    "lineWidth": 100
  },
  "organizeImports": {
    "enabled": true
  },
  "linter": {
    "enabled": true,
    "rules": {
      "recommended": true,
      "complexity": {
        "noExcessiveCognitiveComplexity": "warn",
        "noVoid": "error"
      },
      "correctness": {
        "noUnusedVariables": "error",
        "useHookAtTopLevel": "error"
      },
      "suspicious": {
        "noExplicitAny": "warn",
        "noArrayIndexKey": "warn"
      },
      "style": {
        "useConst": "error",
        "useTemplate": "error"
      }
    }
  },
  "javascript": {
    "formatter": {
      "quoteStyle": "single",
      "semicolons": "always",
      "trailingCommas": "es5"
    }
  }
}
```

<a name="blueprint-2"></a>
## Blueprint 2: Monorepo Override & Scoped Test Relaxation (`apps/web/biome.json`)

```json
{
  "$schema": "https://biomejs.dev/schemas/2.0.0/schema.json",
  "extends": "//",
  "overrides": [
    {
      "includes": ["**/*.test.ts", "**/*.spec.tsx"],
      "linter": {
        "rules": {
          "suspicious": {
            "noExplicitAny": "off"
          }
        }
      }
    }
  ]
}
```

<a name="blueprint-3"></a>
## Blueprint 3: Programmatic Biome JSON Diagnostics Parser (TypeScript)

```typescript
// src/quality/biome-json-reporter.ts
export interface BiomeDiagnosticEntry {
  readonly category: string;
  readonly severity: 'error' | 'warning' | 'information';
  readonly description: string;
  readonly location: {
    readonly path: { readonly file: string };
    readonly span?: readonly [number, number];
  };
}

export interface BiomeJsonReport {
  readonly summary: {
    readonly errors: number;
    readonly warnings: number;
  };
  readonly diagnostics: readonly BiomeDiagnosticEntry[];
}

export function extractActionableBiomeErrors(rawJson: string): BiomeDiagnosticEntry[] {
  const parsed = JSON.parse(rawJson) as BiomeJsonReport;
  return (parsed.diagnostics ?? []).filter((d) => d.severity === 'error');
}
```
