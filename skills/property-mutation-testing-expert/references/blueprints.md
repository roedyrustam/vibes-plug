# property-mutation-testing-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: 1. Property-Based Testing with fast-check (TypeScript)

```typescript
import fc from 'fast-check';
import { describe, it, expect } from 'vitest';

describe('Array sorting properties', () => {
  it('output has the same length as input', () => {
    fc.assert(
      fc.property(fc.array(fc.integer()), (arr) => {
        const sorted = [...arr].sort((a, b) => a - b);
        expect(sorted.length).toBe(arr.length);
      })
    );
  });

  it('output is ordered (monotonically non-decreasing)', () => {
    fc.assert(
      fc.property(fc.array(fc.integer()), (arr) => {
        const sorted = [...arr].sort((a, b) => a - b);
        for (let i = 1; i < sorted.length; i++) {
          expect(sorted[i]).toBeGreaterThanOrEqual(sorted[i - 1]);
        }
      })
    );
  });

  it('output is a permutation of input (same elements)', () => {
    fc.assert(
      fc.property(fc.array(fc.integer()), (arr) => {
        const sorted = [...arr].sort((a, b) => a - b);
        const inputCounts = countElements(arr);
        const outputCounts = countElements(sorted);
        expect(outputCounts).toEqual(inputCounts);
      })
    );
  });

  it('sorting is idempotent (sorting twice = sorting once)', () => {
    fc.assert(
      fc.property(fc.array(fc.integer()), (arr) => {
        const sortOnce = [...arr].sort((a, b) => a - b);
        const sortTwice = [...sortOnce].sort((a, b) => a - b);
        expect(sortTwice).toEqual(sortOnce);
      })
    );
  });
});

function countElements(arr: number[]): Map<number, number> {
  const counts = new Map<number, number>();
  for (const item of arr) {
    counts.set(item, (counts.get(item) ?? 0) + 1);
  }
  return counts;
}
```

<a name="blueprint-2"></a>
## Blueprint 2: 4. Stateful Model-Based Property Testing (`fc.commands` Ledger Invariant)

```typescript
import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';

class ProductionWallet {
  private balanceCents = 0;
  deposit(amountCents: number): void {
    if (amountCents <= 0) throw new Error('Deposit must be positive');
    this.balanceCents += amountCents;
  }
  withdraw(amountCents: number): boolean {
    if (amountCents <= 0 || amountCents > this.balanceCents) return false;
    this.balanceCents -= amountCents;
    return true;
  }
  getBalanceCents(): number {
    return this.balanceCents;
  }
}

interface WalletModel {
  expectedBalanceCents: number;
}

class DepositCommand implements fc.Command<WalletModel, ProductionWallet> {
  constructor(readonly amountCents: number) {}
  check = () => this.amountCents > 0;
  run(model: WalletModel, real: ProductionWallet): void {
    real.deposit(this.amountCents);
    model.expectedBalanceCents += this.amountCents;
    expect(real.getBalanceCents()).toBe(model.expectedBalanceCents);
  }
  toString = () => `Deposit(${this.amountCents})`;
}

class WithdrawCommand implements fc.Command<WalletModel, ProductionWallet> {
  constructor(readonly amountCents: number) {}
  check = () => this.amountCents > 0;
  run(model: WalletModel, real: ProductionWallet): void {
    const succeeded = real.withdraw(this.amountCents);
    if (this.amountCents <= model.expectedBalanceCents) {
      expect(succeeded).toBe(true);
      model.expectedBalanceCents -= this.amountCents;
    } else {
      expect(succeeded).toBe(false);
    }
    expect(real.getBalanceCents()).toBe(model.expectedBalanceCents);
    expect(real.getBalanceCents()).toBeGreaterThanOrEqual(0);
  }
  toString = () => `Withdraw(${this.amountCents})`;
}

describe('Stateful Wallet Conservation Property', () => {
  it('preserves non-negative integer balance across arbitrary command sequences', () => {
    const commandArb = fc.commands(
      [
        fc.integer({ min: 1, max: 500_000 }).map((n) => new DepositCommand(n)),
        fc.integer({ min: 1, max: 500_000 }).map((n) => new WithdrawCommand(n)),
      ],
      { maxCommands: 50 }
    );

    fc.assert(
      fc.property(commandArb, (cmds) => {
        const setup = () => ({
          model: { expectedBalanceCents: 0 },
          real: new ProductionWallet(),
        });
        fc.modelRun(setup, cmds);
      }),
      { numRuns: 250 }
    );
  });
});
```

<a name="blueprint-3"></a>
## Blueprint 3: 3. Mutation Testing with Stryker (TypeScript/JavaScript)

```json
// stryker.config.json
{
  "$schema": "https://raw.githubusercontent.com/stryker-mutator/stryker/master/packages/core/schema/stryker-core.schema.json",
  "mutate": ["src/**/*.ts", "!src/**/*.test.ts", "!src/**/*.spec.ts"],
  "testRunner": "vitest",
  "reporters": ["html", "progress", "dashboard"],
  "thresholds": {
    "high": 90,
    "low": 70,
    "break": 60
  },
  "concurrency": 4,
  "timeoutMS": 10000
}
```
