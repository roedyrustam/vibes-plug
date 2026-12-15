# Rust 2024 Edition (v1.88+) — Type-State, Tokio, Axum 0.8 & Backpressure Blueprints

> Offloaded from `skills/rust-programming-expert/SKILL.md` via Phase-3 Progressive Disclosure (zero content loss).

### 4. Canonical Rust Book Principles (Chapters 1–20 Mastery)

#### Memory Layout & Zero-Cost Abstractions
Rust achieves C/C++ speed with memory safety by compiling abstractions into identical machine code:
- **`Copy` vs `Clone`**: Types implementing `Copy` undergo a bitwise stack copy with zero heap overhead (integers, floats, booleans, fixed-size arrays of `Copy`). Types implementing `Clone` require explicit, potentially heap-allocating duplication.
- **Fat Pointers**: Slices (`&str`, `&[T]`) consist of two `usize` words: pointer to data + element count. Trait objects (`&dyn Trait`, `Box<dyn Trait>`) consist of pointer to instance + pointer to virtual method table (vtable).
- **Zero-Sized Types (ZSTs)**: Marker types like unit structs `struct Empty;` consume zero bytes of memory at runtime, enabling compile-time validation without memory overhead.

#### The Type-State Pattern (Compile-Time Finite State Machine)
Encode program states into Rust's type system to make illegal state transitions physically impossible to compile:

```rust
// Type-State Pattern for an E-Commerce Order Lifecycle
pub struct Draft;
pub struct Placed {
    pub payment_reference: String,
}
pub struct Shipped {
    pub tracking_number: String,
}

pub struct Order<State> {
    pub order_id: String,
    pub items: Vec<String>,
    pub total_cents: u64,
    pub state: State,
}

impl Order<Draft> {
    pub fn new(order_id: String) -> Self {
        Order {
            order_id,
            items: Vec::new(),
            total_cents: 0,
            state: Draft,
        }
    }

    pub fn add_item(mut self, item: String, price_cents: u64) -> Self {
        self.items.push(item);
        self.total_cents += price_cents;
        self
    }

    // State Transition: Consumes Draft and returns Placed
    pub fn place_order(self, payment_reference: String) -> Order<Placed> {
        Order {
            order_id: self.order_id,
            items: self.items,
            total_cents: self.total_cents,
            state: Placed { payment_reference },
        }
    }
}

impl Order<Placed> {
    // Only a Placed order can transition to Shipped
    pub fn ship(self, tracking_number: String) -> Order<Shipped> {
        Order {
            order_id: self.order_id,
            items: self.items,
            total_cents: self.total_cents,
            state: Shipped { tracking_number },
        }
    }
}
```

#### Smart Pointers & Interior Mutability Strategy
| Pointer Type | Allocation | Ownership | Thread-Safety | Use Case |
| :--- | :--- | :--- | :--- | :--- |
| `Box<T>` | Heap | Single Owner | Safe (`Send`/`Sync` if `T` is) | Recursive types, large stack data transfer |
| `Rc<T>` | Heap | Shared (Ref-Count) | Non-Thread-Safe | Graph structures, single-threaded shared nodes |
| `Arc<T>` | Heap | Shared (Atomic Ref-Count) | Thread-Safe | Shared state across Tokio tasks / OS threads |
| `RefCell<T>` | Stack/Heap | Borrow at runtime | Non-Thread-Safe | Single-threaded interior mutability |
| `Mutex<T>` | Stack/Heap | Mutual exclusion | Thread-Safe | Shared mutable state across threads |
| `RwLock<T>` | Stack/Heap | Multiple read / single write | Thread-Safe | Read-heavy concurrent caches |

#### Concurrency & The Tokio Await Rule:
> [!CRITICAL]
> **Never hold a standard `std::sync::MutexGuard` across a Tokio `.await` point!**
> Holding a non-async mutex guard across an `.await` suspends the task while keeping the OS thread locked, leading to worker starvation and deadlock. Use `tokio::sync::Mutex` or scope the lock into an isolated block that drops the guard before `.await`.

```rust
// Safe Concurrent Cache with tokio::sync::RwLock
use std::collections::HashMap;
use std::sync::Arc;
use tokio::sync::RwLock;

#[derive(Clone)]
pub struct ConcurrentCache {
    storage: Arc<RwLock<HashMap<String, String>>>,
}

impl ConcurrentCache {
    pub fn new() -> Self {
        Self {
            storage: Arc::new(RwLock::new(HashMap::new())),
        }
    }

    pub async fn get(&self, key: &str) -> Option<String> {
        let read_guard = self.storage.read().await;
        read_guard.get(key).cloned()
    }

    pub async fn insert(&self, key: String, value: String) {
        let mut write_guard = self.storage.write().await;
        write_guard.insert(key, value);
    }
}
```

---

### 5. Rust 2024 Edition (v1.88+) Modern Idioms

1. **`async fn` in Traits (RPITIT)**: Stable native support without the `#[async_trait]` macro box overhead.
2. **`let-else` Guard Clauses**: Eliminates deep nesting when extracting values or early returning:
   ```rust
   let Some(token) = request.headers().get("authorization") else {
       return Err(AppError::Unauthorized);
   };
   ```
3. **`if let` Chains**: Clean logical AND combinations in pattern matching:
   ```rust
   if let Some(user) = maybe_user && user.is_active && user.role == Role::Admin {
       grant_access();
   }
   ```
4. **`gen` Blocks**: Native lazy generator iterators for streaming sequences.

---

### 6. Production Blueprint: Axum 0.8 REST Service with SQLx & thiserror

```rust
use axum::{
    extract::{Path, State},
    http::StatusCode,
    response::{IntoResponse, Response},
    routing::{get, post},
    Json, Router,
};
use serde::{Deserialize, Serialize};
use sqlx::{postgres::PgPoolOptions, PgPool};
use std::net::SocketAddr;
use thiserror::Error;

// 1. Structured Domain Error with thiserror
#[derive(Debug, Error)]
pub enum AppError {
    #[error("Resource not found: {0}")]
    NotFound(String),
    #[error("Database constraint violation: {0}")]
    Conflict(String),
    #[error("Internal database failure: {0}")]
    Database(#[from] sqlx::Error),
    #[error("Invalid client request: {0}")]
    BadRequest(String),
}

impl IntoResponse for AppError {
    fn into_response(self) -> Response {
        let (status, message) = match &self {
            AppError::NotFound(msg) => (StatusCode::NOT_FOUND, msg.clone()),
            AppError::Conflict(msg) => (StatusCode::CONFLICT, msg.clone()),
            AppError::Database(_) => (
                StatusCode::INTERNAL_SERVER_ERROR,
                "Internal server error occurred".to_string(),
            ),
            AppError::BadRequest(msg) => (StatusCode::BAD_REQUEST, msg.clone()),
        };

        let body = Json(serde_json::json!({
            "error": {
                "message": message,
                "code": status.as_u16()
            }
        }));

        (status, body).into_response()
    }
}

// 2. Data Models with Strict Serde Validation
#[derive(Debug, Serialize, Deserialize, sqlx::FromRow)]
pub struct Account {
    pub id: String,
    pub username: String,
    pub email: String,
}

#[derive(Debug, Deserialize)]
pub struct CreateAccountPayload {
    pub username: String,
    pub email: String,
}

#[derive(Clone)]
pub struct AppState {
    pub db: PgPool,
}

// 3. Extractor Handlers with Type Safety
pub async fn get_account_handler(
    Path(account_id): Path<String>,
    State(state): State<AppState>,
) -> Result<Json<Account>, AppError> {
    let account = sqlx::query_as!(
        Account,
        "SELECT id, username, email FROM accounts WHERE id = $1",
        account_id
    )
    .fetch_optional(&state.db)
    .await?
    .ok_or_else(|| AppError::NotFound(format!("Account {} does not exist", account_id)))?;

    Ok(Json(account))
}

pub async fn create_account_handler(
    State(state): State<AppState>,
    Json(payload): Json<CreateAccountPayload>,
) -> Result<(StatusCode, Json<Account>), AppError> {
    if payload.username.trim().is_empty() {
        return Err(AppError::BadRequest("Username cannot be empty".to_string()));
    }

    let new_id = uuid::Uuid::new_v4().to_string();
    let created = sqlx::query_as!(
        Account,
        "INSERT INTO accounts (id, username, email) VALUES ($1, $2, $3) RETURNING id, username, email",
        new_id,
        payload.username,
        payload.email
    )
    .fetch_one(&state.db)
    .await?;

    Ok((StatusCode::CREATED, Json(created)))
}

pub fn create_router(state: AppState) -> Router {
    Router::new()
        .route("/api/v1/accounts/{id}", get(get_account_handler))
        .route("/api/v1/accounts", post(create_account_handler))
        .with_state(state)
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let database_url = std::env::var("DATABASE_URL").unwrap_or_else(|_| {
        "postgres://postgres:postgres@localhost:5432/vibe_production".to_string()
    });

    let pool = PgPoolOptions::new()
        .max_connections(25)
        .connect(&database_url)
        .await?;

    let app_state = AppState { db: pool };
    let app = create_router(app_state);

    let address = SocketAddr::from(([0, 0, 0, 0], 8080));
    let listener = tokio::net::TcpListener::bind(address).await?;
    println!("Axum 0.8 service running on http://{}", address);
    axum::serve(listener, app).await?;

    Ok(())
}
```

### 7. Bounded Backpressure `mpsc` Worker Pool & Cooperative Shutdown (`CancellationToken`)

Never spawn unbounded channels (`mpsc::unbounded_channel`) in network-facing services. Enforce backpressure with bounded `tokio::sync::mpsc::channel(capacity)` and coordinate clean shutdown with `tokio_util::sync::CancellationToken`:

```rust
use std::time::Duration;
use tokio::sync::mpsc;
use tokio::task::JoinSet;
use tokio_util::sync::CancellationToken;

#[derive(Debug)]
pub struct LedgerJob {
    pub job_id: String,
    pub amount_minor: i64,
}

pub async fn run_bounded_worker_pool(
    mut rx: mpsc::Receiver<LedgerJob>,
    cancel_token: CancellationToken,
    concurrency_limit: usize,
) {
    let semaphore = std::sync::Arc::new(tokio::sync::Semaphore::new(concurrency_limit.max(1)));
    let mut join_set = JoinSet::new();

    loop {
        tokio::select! {
            biased;
            _ = cancel_token.cancelled() => {
                break;
            }
            maybe_job = rx.recv() => {
                let Some(job) = maybe_job else { break };
                let Ok(permit) = semaphore.clone().acquire_owned().await else { break };
                let child_token = cancel_token.child_token();

                join_set.spawn(async move {
                    let _permit = permit;
                    tokio::select! {
                        _ = child_token.cancelled() => Err("cancelled"),
                        _ = tokio::time::sleep(Duration::from_millis(10)) => Ok(job.job_id),
                    }
                });
            }
        }
    }

    // Drain in-flight tasks before exiting
    while join_set.join_next().await.is_some() {}
}
```
