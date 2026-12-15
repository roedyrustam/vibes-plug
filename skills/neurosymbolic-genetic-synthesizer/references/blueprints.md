# neurosymbolic-genetic-synthesizer — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: 3. Quality-Diversity MAP-Elites Archive Controller / Kontroler Arsip MAP-Elites Quality-Diversity

```typescript
export interface CandidateGenome {
  id: string;
  code: string;
  fitnessScore: number;
  cyclomaticComplexity: number;
  memoryFootprintKb: number;
}

export class MapElitesGridArchive {
  private readonly cells = new Map<string, CandidateGenome>();

  public insertCandidate(candidate: CandidateGenome): boolean {
    const nicheKey = `c${Math.min(10, Math.floor(candidate.cyclomaticComplexity / 2))}_m${Math.min(10, Math.floor(candidate.memoryFootprintKb / 64))}`;
    const incumbent = this.cells.get(nicheKey);
    if (!incumbent || candidate.fitnessScore > incumbent.fitnessScore) {
      this.cells.set(nicheKey, candidate);
      return true;
    }
    return false;
  }

  public getEliteCount(): number {
    return this.cells.size;
  }
}
```

<a name="blueprint-2"></a>
## Blueprint 2: Blueprint 1: Quality-Diversity MAP-Elites Archive (`engine/map-elites-archive.ts`)

```typescript
export interface CandidateProgram {
  id: string;
  sourceCode: string;
  fitnessScore: number; // Higher is better
  featureDescriptor: [number, number]; // e.g. [timeComplexityScore, memoryEfficiencyScore]
  generation: number;
}

export class MapElitesArchive {
  private grid: Map<string, CandidateProgram> = new Map();
  private readonly gridSize: number;

  constructor(gridSize = 10) {
    this.gridSize = gridSize;
  }

  public getCellKey(descriptor: [number, number]): string {
    const d1 = Math.max(0, Math.min(this.gridSize - 1, Math.floor(descriptor[0] * this.gridSize)));
    const d2 = Math.max(0, Math.min(this.gridSize - 1, Math.floor(descriptor[1] * this.gridSize)));
    return `${d1}:${d2}`;
  }

  public insertCandidate(candidate: CandidateProgram): boolean {
    const key = this.getCellKey(candidate.featureDescriptor);
    const existing = this.grid.get(key);

    if (!existing || candidate.fitnessScore > existing.fitnessScore) {
      this.grid.set(key, candidate);
      return true; // New elite recorded
    }
    return false;
  }

  public sampleElite(): CandidateProgram {
    const elites = Array.from(this.grid.values());
    if (elites.length === 0) {
      throw new Error('[MapElitesArchive] Cannot sample from empty archive.');
    }
    const index = Math.floor(Math.random() * elites.length);
    return elites[index];
  }

  public getCoverage(): { totalElites: number; maxCapacity: number; coveragePercent: number } {
    const totalElites = this.grid.size;
    const maxCapacity = this.gridSize * this.gridSize;
    return {
      totalElites,
      maxCapacity,
      coveragePercent: (totalElites / maxCapacity) * 100
    };
  }
}
```

<a name="blueprint-3"></a>
## Blueprint 3: Blueprint 2: FunSearch Genetic Loop Evaluator (`engine/funsearch-loop.ts`)

```typescript
import { MapElitesArchive, CandidateProgram } from './map-elites-archive.js';

export interface EvaluationResult {
  passed: boolean;
  score: number;
  runtimeMs: number;
  memoryMb: number;
}

export type MutationFn = (parentCode: string, promptContext: string) => Promise<string>;
export type EvaluatorFn = (code: string) => Promise<EvaluationResult>;

export class FunSearchGeneticEngine {
  constructor(
    private archive: MapElitesArchive,
    private mutate: MutationFn,
    private evaluate: EvaluatorFn
  ) {}

  public async runEvolutionCycle(
    initialSeed: string,
    promptObjective: string,
    maxGenerations = 20
  ): Promise<CandidateProgram> {
    // 1. Evaluate Initial Seed
    const initialEval = await this.evaluate(initialSeed);
    let bestElite: CandidateProgram = {
      id: 'gen_0_seed',
      sourceCode: initialSeed,
      fitnessScore: initialEval.score,
      featureDescriptor: [Math.min(1.0, 100 / (initialEval.runtimeMs + 1)), Math.min(1.0, 50 / (initialEval.memoryMb + 1))],
      generation: 0
    };
    this.archive.insertCandidate(bestElite);

    // 2. Evolutionary Search Generations
    for (let gen = 1; gen <= maxGenerations; gen++) {
      const parent = this.archive.sampleElite();
      const mutatedCandidateCode = await this.mutate(parent.sourceCode, promptObjective);

      const evalResult = await this.evaluate(mutatedCandidateCode);
      if (evalResult.passed) {
        const candidate: CandidateProgram = {
          id: `gen_${gen}_${Date.now()}`,
          sourceCode: mutatedCandidateCode,
          fitnessScore: evalResult.score,
          featureDescriptor: [
            Math.min(1.0, 100 / (evalResult.runtimeMs + 1)),
            Math.min(1.0, 50 / (evalResult.memoryMb + 1))
          ],
          generation: gen
        };

        const inserted = this.archive.insertCandidate(candidate);
        if (inserted && candidate.fitnessScore > bestElite.fitnessScore) {
          bestElite = candidate;
        }
      }
    }

    return bestElite;
  }
}
```
