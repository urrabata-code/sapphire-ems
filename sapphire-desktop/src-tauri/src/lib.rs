mod api;

use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_notification::init())
        .setup(|app| {
            let state = api::AppState::load(app.handle())?;
            app.manage(state);
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            api::get_config,
            api::set_api_base_url,
            api::test_connection,
            api::login,
            api::logout,
            api::has_session,
            api::api_request,
            api::public_request,
            api::download_file,
            api::save_text_file,
            api::show_notification,
        ])
        .run(tauri::generate_context!())
        .expect("error while running Sapphire EMS");
}
