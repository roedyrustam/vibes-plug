# tauri-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: 1. Rust Backend Command & Streaming Handler (`src-tauri/src/lib.rs`)

```rust
use serde::{Deserialize, Serialize};
use tauri::{
    ipc::Channel,
    Manager, WebviewUrl, WebviewWindowBuilder,
};

#[derive(Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ProgressPayload {
    pub step: u32,
    pub total: u32,
    pub message: String,
}

#[derive(Serialize, Deserialize)]
pub struct MetricsPayload {
    pub cpu_usage: f32,
    pub memory_used_mb: u64,
}

#[tauri::command]
pub async fn fetch_system_metrics() -> Result<MetricsPayload, String> {
    Ok(MetricsPayload {
        cpu_usage: 12.4,
        memory_used_mb: 2048,
    })
}

// Tauri v2.12+ Streaming IPC Channel pattern
#[tauri::command]
pub async fn start_streaming_task(
    task_name: String,
    on_progress: Channel<ProgressPayload>,
) -> Result<String, String> {
    let total_steps = 5;
    for step in 1..=total_steps {
        tokio::time::sleep(tokio::time::Duration::from_millis(150)).await;
        let payload = ProgressPayload {
            step,
            total: total_steps,
            message: format!("Processing {} (step {}/{})", task_name, step, total_steps),
        };
        on_progress.send(payload).map_err(|err| err.to_string())?;
    }
    Ok(format!("Task '{}' completed successfully", task_name))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            // Tauri 2.12+ Window creation with Permission Request Handler
            let main_window = WebviewWindowBuilder::new(
                app,
                "main",
                WebviewUrl::App("index.html".into()),
            )
            .title("Sovereign Tauri Desktop")
            .inner_size(1024.0, 768.0)
            .on_permission_request(|_webview, request| {
                // Least-privilege allowlist: deny sensitive OS permissions by default
                match format!("{:?}", request.permission()).as_str() {
                    "Notifications" | "ClipboardRead" => tauri::webview::PermissionState::Granted,
                    _ => tauri::webview::PermissionState::Denied,
                }
            })
            .build()?;

            #[cfg(debug_assertions)]
            main_window.open_devtools();

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            fetch_system_metrics,
            start_streaming_task
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
```

<a name="blueprint-2"></a>
## Blueprint 2: 2. Frontend TypeScript Invocation with Channel (`src/lib/streaming.ts`)

```typescript
import { Channel, invoke } from '@tauri-apps/api/core';

export interface ProgressPayload {
  step: number;
  total: number;
  message: string;
}

export interface MetricsPayload {
  cpu_usage: number;
  memory_used_mb: number;
}

export async function getSystemMetrics(): Promise<MetricsPayload> {
  return await invoke<MetricsPayload>('fetch_system_metrics');
}

// Tauri v2.12+ Typed Channel streaming consumption
export async function runStreamingTask(
  taskName: string,
  onProgressUpdate: (progress: ProgressPayload) => void
): Promise<string> {
  const channel = new Channel<ProgressPayload>();

  channel.onmessage = (payload) => {
    onProgressUpdate(payload);
  };

  return await invoke<string>('start_streaming_task', {
    taskName,
    onProgress: channel,
  });
}
```

<a name="blueprint-3"></a>
## Blueprint 3: Blueprint 3

```rust
use std::path::{Component, Path, PathBuf};
use tauri::{AppHandle, Manager, State};
use tokio::sync::RwLock;

pub struct VaultState {
    pub active_workspace: RwLock<String>,
}

pub fn resolve_safe_appdata_path(app: &AppHandle, relative_name: &str) -> Result<PathBuf, String> {
    let base_dir = app.path().app_data_dir().map_err(|e| e.to_string())?;
    let candidate = Path::new(relative_name);

    // Reject absolute paths, parent directory traversal (..), and root prefixes
    if candidate.is_absolute()
        || candidate
            .components()
            .any(|c| matches!(c, Component::ParentDir | Component::RootDir | Component::Prefix(_)))
    {
        return Err("SECURITY_VIOLATION: Path traversal outside app_data_dir is forbidden".into());
    }

    Ok(base_dir.join(candidate))
}

#[tauri::command]
pub async fn set_active_workspace(
    workspace_id: String,
    state: State<'_, VaultState>,
) -> Result<String, String> {
    let mut guard = state.active_workspace.write().await;
    *guard = workspace_id.clone();
    Ok(workspace_id)
}
```
