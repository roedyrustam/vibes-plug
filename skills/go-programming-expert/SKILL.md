---
name: go-programming-expert
description: "Go 1.24+ microservices, sqlc, net/http, and concurrency patterns / Pemrograman Go 1.24+, microservices, sqlc, dan pola konkuren."
author: "Roedy Rustam"
version: "5.2.0"

---

# Go Programming Expert (Go 1.24 / 1.25 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
Connects and orchestrates with domain skills:
- **API Design & Protocols**: `api-design-expert`, `spec-driven-development-expert`, and  for gRPC/protobuf contract design, REST endpoints, and RFC 9457 Problem Details.
- **Data Persistence**: `database-orm-expert` for sqlc type-safe query generation, `pgx/v5` connection pooling, and transactional data integrity.
- **Realtime & Streaming**: `sse-websocket-streaming-expert` for goroutine-backed streaming pipelines and low-latency WebSocket hubs.
- **Testing & Quality**: `autonomous-tdd-debugger`, `e2e-testing-expert`, and `anti-slop` for executing `go test -v ./...`, synthetic clock testing via `testing/synctest`, and strict error checking (`if err != nil`).
- **Orchestration**: `brainstorming` and `zero-to-prod-orchestrator` (Phase 4: Backend & APIs).
- **Cross-Domain Synergy & Subagent Swarm Integration**: `htmx-hypermedia-expert`

### Description
Expert-level Go development for building high-performance microservices, concurrent pipelines, and production CLI tools. Covers **Go 1.24+ and 1.25** features (Swiss Table maps, weak pointers, `testing/synctest` deterministic concurrency testing, `tool` directives in `go.mod`), structured logging with `slog`, enhanced ServeMux pattern routing, sqlc type-safe SQL, and robust worker pools.

### Trigger Conditions
- Writing Go 1.24+ / 1.25+ microservices, APIs, or high-throughput distributed workers.
- Utilizing Go 1.24+ Swiss Table optimizations, weak pointers (`weak.Pointer`), or generic type aliases.
- Running deterministic concurrency tests using `testing/synctest` without flaky `time.Sleep`.
- Managing tool dependencies using the official `tool` directive in `go.mod`.
- Writing type-safe SQL with **sqlc** or connection-pooled PostgreSQL with **pgx/v5**.
- Building HTTP servers using standard `net/http` ServeMux method & wildcard routing.

---

### Go 1.24 / 1.25 Core Architectural Features

#### 1. Go 1.24+ Tool Dependencies in `go.mod`
Go 1.24 standardizes executable developer tooling dependencies directly in `go.mod`, eliminating legacy `tools.go` boilerplate:
```bash
# Add a tool dependency
go get -tool github.com/sqlc-dev/sqlc/cmd/sqlc@latest
go get -tool github.com/golangci/golangci-lint/cmd/golangci-lint@latest

# Run the tool directly
go tool sqlc generate
go tool golangci-lint run
```
```go
// go.mod snippet
tool (
    github.com/sqlc-dev/sqlc/cmd/sqlc
    github.com/golangci/golangci-lint/cmd/golangci-lint
)
```

#### 2. Weak Pointers (`weak.Pointer`) & In-Memory Caching
Go 1.24 introduces `weak.Make()` and `weak.Pointer` to reference heap objects without preventing the Garbage Collector from freeing them:
> **Code Blueprint #1** (`go`, 45 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### 3. Deterministic Concurrency Testing with `testing/synctest`
Go 1.24 introduces `testing/synctest` (GOEXPERIMENT=synctest) to test concurrent code with virtual clocks:
> **Code Blueprint #2** (`go`, 31 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

#### 4. Range-Over-Func Iterators (Go 1.24+ Standard)
Stream sequence processing with zero slice allocations:
> **Code Blueprint #3** (`go`, 31 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

#### 5. HTTP Microservice with `net/http` ServeMux & `log/slog`
Zero-dependency HTTP server with method routing, path parameters, and structured JSON telemetry:
> **Code Blueprint #4** (`go`, 48 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

#### 6. Type-Safe SQL with sqlc & pgx/v5
```sql
-- queries/users.sql
-- name: GetUser :one
SELECT id, name, email, created_at FROM users WHERE id = $1 LIMIT 1;

-- name: CreateUser :one
INSERT INTO users (name, email) VALUES ($1, $2) RETURNING id, name, email, created_at;
```

> **Code Blueprint #6** (`go`, 24 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-6).

#### 7. Bounded `errgroup.WithContext` Fan-Out & Graceful `signal.NotifyContext` Shutdown
Prevent goroutine leaks and unbounded concurrency spikes by combining `errgroup.WithContext` (`g.SetLimit`) with OS signal-driven context cancellation:

> **Code Blueprint #5** (`go`, 42 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

### Hard Guardrails (Declarative Invariants)
- **Slowloris-Resistant `http.Server` Timeouts**: MUST configure `http.Server` with explicit `ReadHeaderTimeout`, `ReadTimeout`, `WriteTimeout`, and `IdleTimeout` instead of calling bare `http.ListenAndServe(addr, mux)`.
- **Zero Swallowed Errors (`_ = err`)**: MUST check every returned `err != nil` and wrap with context via `fmt.Errorf("operation: %w", err)` so `errors.Is` and `errors.As` chains remain intact.
- **Context-Bound Goroutines & `errgroup.SetLimit`**: MUST bind background goroutines to `context.Context` (`ctx.Done()`) and bound concurrent fan-out with `errgroup.WithContext` + `g.SetLimit(n)`.
- **Deterministic Virtual-Clock Concurrency Tests**: MUST use `testing/synctest` (`synctest.Run`) instead of flaky `time.Sleep` waits when testing timeouts, retries, and worker pools.
- **Parameterized `sqlc` / `pgx/v5` Queries**: MUST execute SQL through compile-time verified `sqlc` methods or parameterized `pgx/v5` positional arguments (`$1`, `$2`), never `fmt.Sprintf` SQL strings.

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `go-programming-expert` with `autonomous-api-drift-healer`, `formal-spec-z3-verifier`, `doku-payment-gateway`, `agentic-m2m-settlement`, `post-quantum-crypto-migrator` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Eliminate brittle REST boilerplate: enforce OpenAPI/TypeSpec drift healing, idempotency keys, RFC 9457 Problem Details, and formal Z3 state-transition invariants.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `go-programming-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
