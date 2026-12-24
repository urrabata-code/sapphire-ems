//! Secure bridge between the web UI and the Laravel API.
//!
//! * The Sanctum bearer token lives only in Rust memory — it is never handed to
//!   JavaScript, never written to disk, and is wiped on logout / 401 / app exit.
//! * JavaScript can only ask for *paths* on the configured API host; it cannot
//!   point the token at any other server.

use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::{collections::HashMap, path::PathBuf, sync::Mutex, time::Duration};
use tauri::{AppHandle, Manager, State};
use tauri_plugin_dialog::DialogExt;

/// Default API address for a fresh install (no saved choice yet).
/// Development default: the local Laravel server (`php artisan serve`).
/// A build can change the default with  set SAPPHIRE_API_URL=https://ems.sapphiretechnologies.us/api/v1
/// Users can switch server on the sign-in screen (Server settings); the choice is saved.
pub const API_BASE_URL: &str = match option_env!("SAPPHIRE_API_URL") {
    Some(url) => url,
    None => "http://127.0.0.1:8000/api/v1",
};
pub const LOCAL_API_URL: &str = "http://127.0.0.1:8000/api/v1";
pub const LIVE_API_URL: &str = "https://ems.sapphiretechnologies.us/api/v1";

/// The only endpoints the app may call without a signed-in session.
const PUBLIC_PATHS: [&str; 3] = ["/auth/forgot-password", "/auth/reset-password", "/auth/register"];

#[derive(Clone, Serialize, Deserialize)]
pub struct Config {
    pub api_base_url: String,
    /// Read-only presets shown in Server settings.
    #[serde(default)]
    pub presets: Vec<(String, String)>,
}

impl Default for Config {
    fn default() -> Self {
        Self { api_base_url: API_BASE_URL.to_string(), presets: presets() }
    }
}

pub struct AppState {
    client: reqwest::Client,
    token: Mutex<Option<String>>,
    config: Mutex<Config>,
    config_path: PathBuf,
}

fn presets() -> Vec<(String, String)> {
    vec![
        ("Local (this PC)".into(), LOCAL_API_URL.into()),
        ("Live (ems.sapphiretechnologies.us)".into(), LIVE_API_URL.into()),
    ]
}

#[derive(Serialize, Debug)]
pub struct ApiError {
    status: u16,
    message: String,
    errors: Option<Value>,
}

impl ApiError {
    fn new(status: u16, message: impl Into<String>) -> Self {
        Self { status, message: message.into(), errors: None }
    }
}

impl AppState {
    pub fn load(app: &AppHandle) -> Result<Self, Box<dyn std::error::Error>> {
        // Saved server choice lives in the app's config folder (e.g. %APPDATA%\\us.sapphiretechnologies.ems\\config.json).
        let dir = app.path().app_config_dir()?;
        std::fs::create_dir_all(&dir)?;
        let config_path = dir.join("config.json");
        let mut config = std::fs::read_to_string(&config_path)
            .ok()
            .and_then(|s| serde_json::from_str::<Config>(&s).ok())
            .filter(|c| validate_base_url(&c.api_base_url).is_ok())
            .unwrap_or_default();
        config.presets = presets();

        let client = reqwest::Client::builder()
            .timeout(Duration::from_secs(30))
            .connect_timeout(Duration::from_secs(8))
            .user_agent(concat!("SapphireEMS-Desktop/", env!("CARGO_PKG_VERSION")))
            .build()?;

        Ok(Self { client, token: Mutex::new(None), config: Mutex::new(config), config_path })
    }

    fn base_url(&self) -> String {
        self.config.lock().unwrap().api_base_url.trim_end_matches('/').to_string()
    }

    fn token(&self) -> Option<String> {
        self.token.lock().unwrap().clone()
    }

    fn set_token(&self, token: Option<String>) {
        *self.token.lock().unwrap() = token;
    }

    /// Build a full URL for an API path, refusing anything that could escape the API host.
    fn url_for(&self, path: &str) -> Result<reqwest::Url, ApiError> {
        let bad = !path.starts_with('/')
            || path.starts_with("//")
            || path.contains("..")
            || path.contains("://")
            || path.contains('\\')
            || path.contains('#')
            || path.chars().any(|c| c.is_control() || c == ' ');
        if bad {
            return Err(ApiError::new(400, "Invalid API path."));
        }
        let base = self.base_url();
        let base_url = reqwest::Url::parse(&base).map_err(|_| ApiError::new(0, "The API address in Settings is not valid."))?;
        let url = reqwest::Url::parse(&format!("{base}{path}")).map_err(|_| ApiError::new(400, "Invalid API path."))?;
        if url.host_str() != base_url.host_str() || url.port_or_known_default() != base_url.port_or_known_default() || url.scheme() != base_url.scheme() {
            return Err(ApiError::new(400, "Invalid API path."));
        }
        Ok(url)
    }

    fn network_error(&self, e: reqwest::Error) -> ApiError {
        let base = self.base_url();
        // Full cause chain, shown on the sign-in screen to help diagnose PC-specific problems.
        let mut detail = e.to_string();
        let mut src = std::error::Error::source(&e);
        while let Some(s) = src {
            detail.push_str(" → ");
            detail.push_str(&s.to_string());
            src = s.source();
        }
        if e.is_timeout() {
            ApiError { status: 0, message: format!("The Sapphire API at {base} did not respond in time."), errors: Some(serde_json::json!({ "detail": [detail] })) }
        } else {
            ApiError { status: 0, message: format!("Cannot reach the Sapphire API at {base}. Make sure the API is running and you are online."), errors: Some(serde_json::json!({ "detail": [detail] })) }
        }
    }

    async fn into_json(&self, resp: reqwest::Response) -> Result<Value, ApiError> {
        let status = resp.status();
        let text = resp.text().await.map_err(|e| self.network_error(e))?;
        let json: Value = serde_json::from_str(&text).unwrap_or(Value::Null);

        if status.is_success() {
            return Ok(json);
        }
        if status.as_u16() == 401 {
            self.set_token(None);
        }
        let message = json
            .get("message")
            .and_then(|m| m.as_str())
            .filter(|m| !m.is_empty())
            .map(String::from)
            .unwrap_or_else(|| match status.as_u16() {
                404 => "The requested record was not found.".into(),
                500..=599 => "The server ran into a problem. Please try again or contact HR.".into(),
                s => format!("Request failed ({s})."),
            });
        Err(ApiError { status: status.as_u16(), message, errors: json.get("errors").cloned() })
    }

    fn authed(&self, rb: reqwest::RequestBuilder) -> Result<reqwest::RequestBuilder, ApiError> {
        let token = self.token().ok_or_else(|| ApiError::new(401, "Please sign in."))?;
        Ok(rb.bearer_auth(token).header("Accept", "application/json"))
    }
}

fn parse_method(method: &str) -> Result<reqwest::Method, ApiError> {
    match method.to_ascii_uppercase().as_str() {
        "GET" => Ok(reqwest::Method::GET),
        "POST" => Ok(reqwest::Method::POST),
        "PUT" => Ok(reqwest::Method::PUT),
        "PATCH" => Ok(reqwest::Method::PATCH),
        "DELETE" => Ok(reqwest::Method::DELETE),
        _ => Err(ApiError::new(400, "Unsupported HTTP method.")),
    }
}

// ---------------------------------------------------------------- settings --

#[tauri::command]
pub fn get_config(state: State<'_, AppState>) -> Config {
    state.config.lock().unwrap().clone()
}

fn validate_base_url(url: &str) -> Result<String, ApiError> {
    let trimmed = url.trim().trim_end_matches('/').to_string();
    let parsed = reqwest::Url::parse(&trimmed).map_err(|_| ApiError::new(422, "Enter a full address, e.g. https://ems.sapphiretechnologies.us/api/v1"))?;
    if !matches!(parsed.scheme(), "http" | "https") || parsed.host_str().is_none() || parsed.query().is_some() || parsed.fragment().is_some() {
        return Err(ApiError::new(422, "The address must start with http:// or https:// and have no ? or #."));
    }
    if parsed.scheme() == "http" {
        let host = parsed.host_str().unwrap_or_default();
        let local = host == "localhost" || host == "127.0.0.1" || host == "::1" || host.starts_with("192.168.") || host.starts_with("10.") || host.ends_with(".local");
        if !local {
            return Err(ApiError::new(422, "Use https:// for internet servers (plain http is only allowed for this PC or the office network)."));
        }
    }
    Ok(trimmed)
}

/// Switch server and remember the choice. Signs out first: a token is never sent to a different server.
#[tauri::command]
pub fn set_api_base_url(state: State<'_, AppState>, url: String) -> Result<Config, ApiError> {
    let url = validate_base_url(&url)?;
    let cfg = Config { api_base_url: url, presets: presets() };
    std::fs::write(&state.config_path, serde_json::to_string_pretty(&serde_json::json!({ "api_base_url": cfg.api_base_url })).unwrap())
        .map_err(|e| ApiError::new(500, format!("Could not save settings: {e}")))?;
    *state.config.lock().unwrap() = cfg.clone();
    state.set_token(None);
    Ok(cfg)
}

#[tauri::command]
pub async fn test_connection(state: State<'_, AppState>) -> Result<Value, ApiError> {
    let url = state.url_for("/health")?;
    let resp = state.client.get(url).header("Accept", "application/json").send().await.map_err(|e| state.network_error(e))?;
    state.into_json(resp).await
}

// ------------------------------------------------------------------- auth ---

#[tauri::command]
pub async fn login(state: State<'_, AppState>, login: String, password: String) -> Result<Value, ApiError> {
    let url = state.url_for("/auth/login")?;
    let device = format!("Sapphire Desktop ({})", std::env::consts::OS);
    let resp = state
        .client
        .post(url)
        .header("Accept", "application/json")
        .json(&serde_json::json!({ "login": login, "password": password, "device_name": device }))
        .send()
        .await
        .map_err(|e| state.network_error(e))?;

    let mut json = state.into_json(resp).await?;
    let token = json
        .get("token")
        .and_then(|t| t.as_str())
        .map(String::from)
        .ok_or_else(|| ApiError::new(500, "The server did not return a session token."))?;
    state.set_token(Some(token));
    if let Some(obj) = json.as_object_mut() {
        obj.remove("token"); // never expose the token to the web view
    }
    Ok(json)
}

#[tauri::command]
pub async fn logout(state: State<'_, AppState>) -> Result<(), ApiError> {
    if let (Some(_), Ok(url)) = (state.token(), state.url_for("/auth/logout")) {
        if let Ok(rb) = state.authed(state.client.post(url)) {
            let _ = rb.send().await; // best effort revoke on the server
        }
    }
    state.set_token(None);
    Ok(())
}

#[tauri::command]
pub fn has_session(state: State<'_, AppState>) -> bool {
    state.token().is_some()
}

// -------------------------------------------------------------- requests ---

#[tauri::command]
pub async fn api_request(
    state: State<'_, AppState>,
    method: String,
    path: String,
    body: Option<Value>,
    query: Option<HashMap<String, String>>,
) -> Result<Value, ApiError> {
    let method = parse_method(&method)?;
    let url = state.url_for(&path)?;
    let mut rb = state.authed(state.client.request(method.clone(), url))?;
    if let Some(q) = query {
        let pairs: Vec<(String, String)> = q.into_iter().filter(|(_, v)| !v.is_empty()).collect();
        rb = rb.query(&pairs);
    }
    if let Some(b) = body {
        if method != reqwest::Method::GET {
            rb = rb.json(&b);
        }
    }
    let resp = rb.send().await.map_err(|e| state.network_error(e))?;
    state.into_json(resp).await
}

/// Unauthenticated calls, limited to forgot / reset password and self-registration.
#[tauri::command]
pub async fn public_request(state: State<'_, AppState>, method: String, path: String, body: Option<Value>) -> Result<Value, ApiError> {
    if !PUBLIC_PATHS.contains(&path.as_str()) {
        return Err(ApiError::new(400, "Invalid API path."));
    }
    let method = parse_method(&method)?;
    let url = state.url_for(&path)?;
    let mut rb = state.client.request(method, url).header("Accept", "application/json");
    if let Some(b) = body {
        rb = rb.json(&b);
    }
    let resp = rb.send().await.map_err(|e| state.network_error(e))?;
    state.into_json(resp).await
}

/// Download an authenticated file (documents, leave certificates) and let the user pick where to save it.
#[tauri::command]
pub async fn download_file(app: AppHandle, state: State<'_, AppState>, path: String, suggested_name: String) -> Result<Option<String>, ApiError> {
    let url = state.url_for(&path)?;
    let resp = state.authed(state.client.get(url))?.send().await.map_err(|e| state.network_error(e))?;
    if !resp.status().is_success() {
        return Err(state.into_json(resp).await.err().unwrap_or_else(|| ApiError::new(500, "Download failed.")));
    }
    let bytes = resp.bytes().await.map_err(|e| state.network_error(e))?;
    save_bytes(&app, &bytes, &suggested_name)
}

/// Save generated text (CSV exports, .ics calendar files) through a native Save dialog.
#[tauri::command]
pub async fn save_text_file(app: AppHandle, content: String, suggested_name: String) -> Result<Option<String>, ApiError> {
    save_bytes(&app, content.as_bytes(), &suggested_name)
}

fn save_bytes(app: &AppHandle, bytes: &[u8], suggested_name: &str) -> Result<Option<String>, ApiError> {
    let safe_name: String = suggested_name
        .chars()
        .map(|c| if c.is_alphanumeric() || matches!(c, '.' | '-' | '_' | ' ') { c } else { '_' })
        .collect();
    let picked = app.dialog().file().set_file_name(&safe_name).blocking_save_file();
    let Some(file_path) = picked else { return Ok(None) };
    let path = file_path.into_path().map_err(|_| ApiError::new(500, "Unsupported save location."))?;
    std::fs::write(&path, bytes).map_err(|e| ApiError::new(500, format!("Could not save the file: {e}")))?;
    Ok(Some(path.to_string_lossy().into_owned()))
}

/// Windows toast for a new in-app notification. Also flashes the taskbar button if the window is in the background.
#[tauri::command]
pub fn show_notification(app: AppHandle, title: String, body: String) -> Result<(), ApiError> {
    use tauri_plugin_notification::NotificationExt;
    let title: String = title.chars().take(120).collect();
    let body: String = body.chars().take(400).collect();
    app.notification()
        .builder()
        .title(title)
        .body(body)
        .show()
        .map_err(|e| ApiError::new(500, &format!("Could not show notification: {e}")))?;
    if let Some(w) = app.get_webview_window("main") {
        if !w.is_focused().unwrap_or(true) {
            let _ = w.request_user_attention(Some(tauri::UserAttentionType::Informational));
        }
    }
    Ok(())
}
