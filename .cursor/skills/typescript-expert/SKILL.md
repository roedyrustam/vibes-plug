---
name: typescript-expert
description: "TypeScript 5.8–7.x strict type system, generics, isolated declarations, and branded types / Sistem tipe TypeScript 5.8–7.x, tipe strict, generics, dan branded types."
author: "Roedy Rustam"
version: "5.2.0"

---

# TypeScript Expert (TypeScript 5.8–7.x Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream & Foundation**: `zero-to-prod-orchestrator` (Phase 2 foundation), `brainstorming`, `session-memory-manager`.
- **AST & Codebase Intelligence**: `living-codebase-ast-graph` (compiler API & type-checker symbols), `scalability-clean-code` (type-safe clean patterns).
- **Backend & Fullstack Runtime**: `js-backend-expert` (Node.js/Bun strict types), `database-orm-expert` (Prisma/Drizzle schema type generation).
- **Frontend & Monorepos**: `senior-frontend` (React 19 type safety), `monorepo-architect` (composite projects & isolated declarations), `form-validation-expert` (Zod schema inference).
- **Cross-Domain Synergy & Subagent Swarm Integration**: `angular-expert`, `solidjs-expert`, `svelte-sveltekit-expert`, `blockchain-web3-expert`

### Description
Expert-level TypeScript development covering the advanced type system, strict mode enforcement, generic programming, utility types, branded types, and type-safe patterns for production applications. Targets **TypeScript 5.8+** features including inferred type predicates, isolated declarations, `NoInfer`, `using` declarations, variadic tuple improvements, and `const` type parameters.

### Trigger Conditions
- Writing TypeScript with advanced generic constraints.
- Enforcing strict type safety in existing codebases.
- Designing type-safe API contracts (REST, tRPC, Zod schemas).
- Implementing branded types for domain modeling.
- Resolving complex type errors or `any` pollution.
- Setting up `tsconfig.json` for strict projects.
- Writing TypeScript utility types or type helpers.

---

### TypeScript 5.x — Key Features

#### `using` Declarations (Explicit Resource Management, TS 5.2)
```typescript
// Automatically calls [Symbol.dispose] on scope exit
function processFile(path: string) {
  using handle = openFile(path); // disposed when function exits
  handle.write('data');
}

// Async version with [Symbol.asyncDispose]
async function processDatabase() {
  await using conn = await getConnection();
  await conn.query('SELECT 1');
} // conn.close() called automatically
```

#### `NoInfer<T>` Utility Type (TS 5.4)
```typescript
// Prevents unintended type widening in generic inference
function createState<T>(initial: T, fallback: NoInfer<T>): T {
  return initial ?? fallback;
}

// TS now errors if fallback type doesn't match initial
createState('hello', 42); // Error: Argument of type 'number' is not assignable to type 'string'
```

#### `const` Type Parameters (TS 5.0)
```typescript
// Infer literal types from generic arguments
function identity<const T>(value: T): T { return value; }

const a = identity(['a', 'b', 'c']); // type: readonly ["a", "b", "c"]
const b = identity({ x: 10 });        // type: { readonly x: 10 }
```

---

### TypeScript 5.5 - 5.8 — New Features

#### Inferred Type Predicates (TS 5.5)
```typescript
// TypeScript now infers type predicates from return statements automatically
const nums = [1, null, 2, undefined, 3].filter((x) => x !== null);
// nums is now inferred as number[] — no manual type assertion needed!

// Before TS 5.5 you needed:
const nums = [1, null, 2].filter((x): x is number => x !== null);

// Works with any refinement pattern:
function isString(x: unknown) {
  return typeof x === 'string'; // TS 5.5 infers: (x: unknown) => x is string
}
```

#### Isolated Declarations (TS 5.5)
```typescript
// New tsconfig option: "isolatedDeclarations": true
// Forces explicit return types on all exported functions — enables
// parallel .d.ts generation (massively speeds up monorepo builds)
export function add(a: number, b: number): number { // explicit return type required
  return a + b;
}
```

#### Iterator Helper Methods (TS 5.6 — ES2025)
```typescript
// Native iterator methods now fully typed
const result = [1, 2, 3, 4, 5]
  .values()          // IteratorObject
  .filter(x => x % 2 === 0)  // 2, 4
  .map(x => x * 10)  // 20, 40
  .toArray();        // [20, 40]
```

---

### Strict Mode Configuration

> **Code Blueprint #1** (`json`, 20 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

> **Note**: Use `"moduleResolution": "Bundler"` with `"module": "Preserve"` for Vite, Next.js, and other bundler-based projects. Use `"NodeNext"` for Node.js/Bun/Deno runtimes.

---

### Advanced Type Patterns

#### Branded Types for Domain Modeling
> **Code Blueprint #2** (`typescript`, 17 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

#### Discriminated Unions for State Machines
> **Code Blueprint #3** (`typescript`, 15 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

#### Template Literal Types
> **Code Blueprint #4** (`typescript`, 15 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

#### Conditional Types and `infer`
```typescript
type UnwrapPromise<T> = T extends Promise<infer U> ? U : T;
type ArrayElement<T> = T extends (infer U)[] ? U : never;
type ReturnType<T> = T extends (...args: any[]) => infer R ? R : never;

// Extract function parameter types
type Parameters<T extends (...args: any) => any> =
  T extends (...args: infer P) => any ? P : never;
```

---

### Type-Safe Patterns

#### Zod Schema + TypeScript Integration
> **Code Blueprint #5** (`typescript`, 20 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

#### Type-Safe Environment Variables
```typescript
// env.ts — validate env at startup
import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL:    z.string().url(),
  NEXTAUTH_SECRET: z.string().min(32),
  NODE_ENV:        z.enum(['development', 'test', 'production']),
  PORT:            z.coerce.number().default(3000),
});

export const env = envSchema.parse(process.env);
// env.PORT is now type `number`, not `string | undefined`
```

#### Generic Repository Pattern
```typescript
interface Repository<T, TId> {
  findById(id: TId): Promise<T | null>;
  findMany(filter?: Partial<T>): Promise<T[]>;
  create(data: Omit<T, 'id' | 'createdAt' | 'updatedAt'>): Promise<T>;
  update(id: TId, data: Partial<Omit<T, 'id'>>): Promise<T>;
  delete(id: TId): Promise<void>;
}

class UserRepository implements Repository<User, UserId> {
  async findById(id: UserId) { /* ... */ }
  // TypeScript enforces all interface methods are implemented
}
```

---

### Common Pitfalls to Avoid

| Anti-Pattern | Problem | Solution |
|---|---|---|
| `as any` | Disables type checking | Use `unknown` + narrowing or Zod |
| `as Type` (unsafe cast) | Bypasses structural checking | Use type guards or `satisfies` |
| `// @ts-ignore` | Silences real errors | Fix the root type issue |
| `!` non-null assertion | Runtime errors if null | Use optional chaining + nullish coalescing |
| `Object` / `{}` type | Accepts anything non-null | Use specific types or `Record<string, unknown>` |
| Implicit `any` in callbacks | Breaks type inference | Always type function parameters |

---

### The `satisfies` Operator (TS 4.9+)
```typescript
// Validates against a type without widening the inferred type
const config = {
  port: 3000,
  host: 'localhost',
  debug: true,
} satisfies Record<string, string | number | boolean>;

// config.port is still inferred as `3000` (literal), not `number`
config.port.toFixed(2); // Works! Literal type preserved.
```

### Hard Guardrails (Declarative Invariants)
1. **Strict Type Checking & Ban on `any` / `@ts-ignore`**:
   - Production codebases MUST enable `"strict": true` in `tsconfig.json`. Usage of `as any`, untyped `any` signatures, and suppressing errors with `// @ts-ignore` is strictly prohibited; developers must use `unknown` with narrowing or `// @ts-expect-error` with an actionable issue justification.
2. **Explicit Type Annotation on Exported Signatures**:
   - Publicly exported functions, classes, and composite monorepo module boundaries MUST declare explicit return types and parameter types (`isolatedDeclarations: true`). Relying on unexported circular inference across package boundaries is strictly prohibited.
3. **Branded Types for Incompatible Domain Identifiers**:
   - Strongly typed entities MUST use branded types (e.g., `type UserId = string & { readonly __brand: unique symbol }`) for primary keys and monetary units to prevent catastrophic argument swapping at call sites.
4. **Deterministic Runtime Boundary Validation via Zod/ArkType**:
   - External inputs crossing process boundaries (HTTP payloads, environment variables, message queues) MUST NOT be cast directly with `as Type`. They MUST be parsed via schema validators (`schema.parse()`) inferring compile-time types.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `typescript-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
