# ORB Desktop

A Windows 10/11 x64 workspace that docks at the upper edge of the primary display. The earlier animated web prototype lives in `legacy/`.

## Install and try

Use the x64 setup executable on Windows with Microsoft Edge WebView2 Runtime. Development builds are unsigned. Verify the source and the checksum before running a downloaded build.

1. Finish the two welcome screens. Use the chevron or Escape to collapse. Hover briefly over the pill or click it to open. The clock becomes a countdown during sessions.
2. Ctrl + Alt + Space toggles the window. Ctrl + 1, 2 and 3 open Focus, Tasks and Notes while ORB has keyboard focus. The tray menu opens, hides or quits ORB.
3. Settings controls width, horizontal placement, surface opacity, hover, fullscreen behavior, login startup, home widgets and credentials. All widgets remain available under Widgets.
4. Start audio in Spotify or YouTube before using Media. The controls send Windows playback keys to the active media session. Browser media handling must be enabled. ORB cannot select a player.
5. Drop files onto the expanded window. The shelf remembers up to 50 paths. Click to reveal a file in Explorer. Moving or deleting the original breaks the link.
6. Calendar schedules local reminders. Timer completion and due reminders open the in-app inbox. ORB must be running for immediate alerts. Overdue entries fire on next launch.

## Data and service access

Notes, timers, tasks, paths, preferences, the latest repository summary, active-time totals and up to 40 inbox items are stored locally in SQLite under %LOCALAPPDATA%/studio.orb.island. This database is not encrypted. Do not put secrets in notes. Clipboard capture starts off and is memory-only. It can include passwords. Clear it after use. Screen time is optional and estimates aggregate active seconds from Windows input idle time while ORB runs. It does not identify apps or websites.

Enter optional keys under Settings on Windows. ORB uses Windows Credential Manager. Remove keys there or through Settings before uninstalling. Use restricted, read-only credentials where possible. Internet access is needed for the following services.

| Widget | Configuration and scope |
| --- | --- |
| World | Enter a city and refresh. Open-Meteo geocoding selects the first match. Check Open-Meteo licensing before commercial distribution. Time zones use the local system clock offline. |
| Assistant | OpenAI project key. Each send is an independent GPT-4.1 mini API request. Usage may cost money. No desktop access is provided to the model. |
| Developer | Enter owner/repository. Public GitHub access works without a key where allowed. Private repositories need repository read access including deployments. Refresh to establish a baseline. Polls compare the latest event and latest deployment status every five minutes. Intermediate events can be missed. |
| Business | Stripe restricted key with Charges read access. Shows captured amounts less refunds for the latest 100 charges in 30 days, in each currency's minor units. Plausible requires a Stats API key and site domain. |
| Usage | Reads the newest 30 JSONL files in each default Windows user profile folder, .claude/projects and .codex/sessions, on demand. Claude counts input and output per message ID and excludes separate cache fields. Codex sums the last cumulative total per file. Forks may overlap. No logs leave the machine. |

## Development

Install Node 24, Rust stable MSVC, Visual Studio C++ Build Tools, Windows SDK and WebView2. From the repository root run:

```sh
npm ci
npm run tauri -- dev
npm run tauri -- build --bundles nsis
```

The native build produces an installer under src-tauri/target/release/bundle/nsis. The manual Windows workflow also builds it. For UI work use `npm run dev` and run `python tests/smoke.py` with Python Playwright and Chromium installed. Preview storage uses browser localStorage. Native-only tools are unavailable there. Use `npm run build` for TypeScript and the production web bundle.

Before distribution test setup, uninstallation, WebView2 availability, tray recovery, multiple DPI scales, fullscreen apps, hardware counters, storage across restarts, shortcuts, media controls, and provider accounts on Windows 10 and 11. Profile idle and active working sets on a 4 GB machine. Sign release binaries and installer.

### Linux cross-build

The alternate per-user packaging path uses MinGW-w64, Rust's x86_64-pc-windows-gnu target and NSIS 3. Run the following in order from the repository root. The installer is written one directory above the checkout. It expects the Evergreen WebView2 Runtime and offers Microsoft's download page if that runtime isn't detected.

```sh
npm ci
npm run build
cargo build --manifest-path src-tauri/Cargo.toml --locked --release --target x86_64-pc-windows-gnu --features tauri/custom-protocol
makensis src-tauri/windows.nsi
```

## Website

The landing page and interactive browser demo are in `website/`. For local testing, copy the original unsigned ORB-0.1.0-x64-Setup.exe into that folder and check the supplied digest. Run `python -m http.server 3199 --bind 127.0.0.1 --directory website` from the project root. In another terminal run `python tests/website.py` with Playwright and Chromium installed. Screenshots are written to the parent of the project directory.

For publication, select GitHub Actions as the Pages source and run **Publish ORB website** on main. It builds a fresh Windows installer and calculates its own checksum before uploading the static site. The executable is excluded from Git.
