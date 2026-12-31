#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
mod services;
use rusqlite::Connection;
use std::{
    os::windows::process::CommandExt,
    process::Command,
    sync::{
        atomic::{AtomicBool, Ordering},
        Mutex,
    },
    time::{Duration, Instant},
};
use tauri::{
    menu::{Menu, MenuItem},
    tray::TrayIconBuilder,
    Emitter, Manager,
};
use windows_sys::Win32::{
    Foundation::RECT,
    Graphics::Gdi::*,
    System::{Power::*, SystemInformation::GetTickCount},
    UI::{Input::KeyboardAndMouse::*, WindowsAndMessaging::*},
};
static AUTO_HIDE: AtomicBool = AtomicBool::new(true);
static USER_HIDDEN: AtomicBool = AtomicBool::new(false);
type Db = Mutex<Connection>;

#[tauri::command]
fn state(db: tauri::State<Db>, content: Option<String>) -> Result<String, String> {
    let conn = db.lock().map_err(|e| e.to_string())?;
    if let Some(s) = content {
        conn.execute("INSERT OR REPLACE INTO orb VALUES(1,?)", [s])
            .map_err(|e| e.to_string())?;
        return Ok(String::new());
    }
    conn.query_row(
        "SELECT coalesce((SELECT data FROM orb WHERE id=1),'{}')",
        [],
        |r| r.get(0),
    )
    .map_err(|e| e.to_string())
}
#[tauri::command]
fn fullscreen(enabled: bool) {
    AUTO_HIDE.store(enabled, Ordering::Relaxed)
}
#[tauri::command]
fn media(action: &str) -> Result<(), String> {
    let key = match action {
        "previous" => VK_MEDIA_PREV_TRACK,
        "play" => VK_MEDIA_PLAY_PAUSE,
        "next" => VK_MEDIA_NEXT_TRACK,
        _ => return Err("Unknown action".into()),
    };
    unsafe {
        keybd_event(key as u8, 0, 0, 0);
        keybd_event(key as u8, 0, KEYEVENTF_KEYUP, 0);
    }
    Ok(())
}
#[tauri::command]
fn launch(app: &str, path: Option<String>) -> Result<(), String> {
    let root = std::path::PathBuf::from(
        std::env::var_os("SystemRoot").ok_or("Missing Windows directory")?,
    );
    let exe = match app {
        "Calculator" => "System32/calc.exe",
        "Notepad" => "System32/notepad.exe",
        "Explorer" => "explorer.exe",
        "Paint" => "System32/mspaint.exe",
        _ => return Err("Unknown app".into()),
    };
    let mut cmd = Command::new(root.join(exe));
    if let Some(p) = path {
        let f = std::path::Path::new(&p);
        if app != "Explorer" || !f.is_absolute() || !f.exists() {
            return Err("File unavailable".into());
        }
        cmd.arg("/select,").arg(p);
    }
    cmd.creation_flags(0x08000000)
        .spawn()
        .map(|_| ())
        .map_err(|e| e.to_string())
}
fn monitor(window: tauri::WebviewWindow) {
    let mut system = sysinfo::System::new();
    let mut nets = sysinfo::Networks::new_with_refreshed_list();
    system.refresh_cpu_usage();
    let mut last = Instant::now();
    let mut hidden = false;
    loop {
        std::thread::sleep(Duration::from_secs(2));
        let elapsed = last.elapsed().as_secs_f64();
        last = Instant::now();
        let mut power: SYSTEM_POWER_STATUS = unsafe { std::mem::zeroed() };
        let mut input = LASTINPUTINFO {
            cbSize: std::mem::size_of::<LASTINPUTINFO>() as u32,
            dwTime: 0,
        };
        let (full, active, battery) = unsafe {
            let hwnd = GetForegroundWindow();
            let mut rect = RECT::default();
            let mut info = MONITORINFO {
                cbSize: std::mem::size_of::<MONITORINFO>() as u32,
                ..Default::default()
            };
            let mut class = [0u16; 64];
            let n = GetClassNameW(hwnd, class.as_mut_ptr(), 64);
            let name = String::from_utf16_lossy(&class[..n as usize]);
            let full = !matches!(name.as_str(), "Progman" | "WorkerW" | "Shell_TrayWnd")
                && GetWindowRect(hwnd, &mut rect) != 0
                && GetMonitorInfoW(MonitorFromWindow(hwnd, MONITOR_DEFAULTTONEAREST), &mut info)
                    != 0
                && {
                    let m = info.rcMonitor;
                    rect.left == m.left
                        && rect.right == m.right
                        && rect.top == m.top
                        && rect.bottom == m.bottom
                };
            let active = GetLastInputInfo(&mut input) != 0
                && GetTickCount().wrapping_sub(input.dwTime) < 60000
                && elapsed < 5.;
            let battery = (GetSystemPowerStatus(&mut power) != 0
                && power.BatteryLifePercent <= 100
                && power.BatteryFlag & 128 == 0)
                .then_some(power.BatteryLifePercent);
            (full, active, battery)
        };
        let hide = full && AUTO_HIDE.load(Ordering::Relaxed);
        if hide != hidden && !USER_HIDDEN.load(Ordering::Relaxed) {
            if hide {
                let _ = window.hide();
            } else {
                let _ = window.show();
            }
        }
        hidden = hide;
        system.refresh_cpu_usage();
        system.refresh_memory();
        nets.refresh(true);
        let (mut down, mut up) = (0, 0);
        for (_, net) in &nets {
            down += net.received();
            up += net.transmitted();
        }
        let _=window.emit("sample",serde_json::json!({"cpu":system.global_cpu_usage(),"ram":system.used_memory(),"total":system.total_memory(),"down":down as f64/elapsed,"up":up as f64/elapsed,"battery":battery,"active":active}));
    }
}
fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_autostart::Builder::new().build())
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .plugin(tauri_plugin_clipboard_manager::init())
        .invoke_handler(tauri::generate_handler![
            state,
            fullscreen,
            media,
            launch,
            services::request,
            services::credential,
            services::usage
        ])
        .setup(|app| {
            let dir = app.path().app_local_data_dir()?;
            std::fs::create_dir_all(&dir)?;
            let db = Connection::open(dir.join("orb.sqlite"))?;
            db.execute_batch(
                "CREATE TABLE IF NOT EXISTS orb(id INTEGER PRIMARY KEY,data TEXT NOT NULL)",
            )?;
            app.manage(Mutex::new(db));
            let show = MenuItem::with_id(app, "show", "Open ORB", true, None::<&str>)?;
            let hide = MenuItem::with_id(app, "hide", "Hide", true, None::<&str>)?;
            let quit = MenuItem::with_id(app, "quit", "Quit ORB", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&show, &hide, &quit])?;
            TrayIconBuilder::new()
                .icon(app.default_window_icon().unwrap().clone())
                .menu(&menu)
                .on_menu_event(|app, e| {
                    let w = app.get_webview_window("main").unwrap();
                    match e.id.as_ref() {
                        "show" => {
                            USER_HIDDEN.store(false, Ordering::Relaxed);
                            let _ = w.show();
                            let _ = w.emit("expand", ());
                        }
                        "hide" => {
                            USER_HIDDEN.store(true, Ordering::Relaxed);
                            let _ = w.hide();
                        }
                        "quit" => app.exit(0),
                        _ => {}
                    }
                })
                .build(app)?;
            let w = app.get_webview_window("main").unwrap();
            std::thread::spawn(move || monitor(w));
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("ORB startup failed");
}
