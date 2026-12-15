# rust-programming-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: Blueprint 1

```
Path (π) Memory Expression Hierarchy:
├── Variable Path:       x
├── Dereference Path:   *ptr
├── Struct Field Path:  record.field
└── Slice/Array Path:   slice[i]

Flow-Sensitive Permissions:
├── Read  (R): Permission to read or copy data from a path
├── Write (W): Permission to mutate data in-place
├── Own   (O): Permission to move data or drop the allocation
└── Flow  (F): Permission to return a reference or pass it out of function scope
```

<a name="blueprint-2"></a>
## Blueprint 2: Memory Pointer Topology & Stack/Heap Layout:

```
STACK FRAME (Local Variables)                    HEAP ALLOCATION
┌─────────────────────────────────┐             ┌─────────────────────────┐
│ Path 's': String                │             │ Index: 0  1  2  3  4    │
│ ├── ptr: 0x55aa ───────────────┼────────────►│ Bytes: [h, e, l, l, o]  │
│ ├── len: 5                      │             │ Capacity: 8             │
│ └── cap: 8                      │             └─────────────────────────┘
├─────────────────────────────────┤
│ Path 'r1': &String (Shared)     │
│ └── ptr: points to stack 's'    │ ───► Lender 's' loses {W, O}, retains {R}
└─────────────────────────────────┘
```

<a name="blueprint-3"></a>
## Blueprint 3: Blueprint 3

```
                      Borrow Checker Error Detected
                                    │
          ┌─────────────────────────┼─────────────────────────┐
          ▼                         ▼                         ▼
   Case 1: Quarantined       Case 2: Mutation           Case 3: Disjoint
   Path Access               During Traversal           Path Splitting
   (Accessing x while        (vec.push while            (v[0] & v[1]
    borrowed)                 iterating &vec)            borrow conflict)
          │                         │                         │
          ▼                         ▼                         ▼
   Shorten borrow live       Two-phase execution:       Use slice.split_at_mut
   range or clone if         collect indices/keys       or field-level struct
   independent lifecycle     first, then mutate         destructuring
```

<a name="blueprint-4"></a>
## Blueprint 4: Blueprint 4

```rust
use axum::{extract::Path, routing::get, Json, Router};
use serde::Serialize;

#[derive(Serialize)]
struct ItemResponse { id: String, status: &'static str }

async fn get_item(Path(id): Path<String>) -> Json<ItemResponse> {
    Json(ItemResponse { id, status: "ok" })
}

pub fn build_router() -> Router {
    Router::new().route("/items/{id}", get(get_item))
}
```
