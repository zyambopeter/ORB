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

Production: https://orb-zf9t.vercel.app/

The independent Next.js site in `website/` uses TypeScript, Tailwind CSS, Framer Motion, GSAP, a locally served Geist font and static export. Its island adapts the former browser timer and checklist. The showcase shares original audio, wallpaper, notes and other demo state across its widgets. Daily Utilities and plugin selections persist under the browser storage key `orb-lab-v1`. Scheduled alerts need the page to stay open. The separate original demo keeps its own notes and tasks in memory. AI replies, business metrics, system events and plugin permissions use examples. The screenshot utility renders a compact desktop image locally without capturing the visitor’s screen. Simulated dashboards and proposed pricing are for design review. Confirm plan entitlements, commercial terms and privacy copy before launch.

From `website/` with Node 24, run `npm ci` and `npm run dev`. For a production export run `npm run build`, then `python -m http.server 3199 --bind 127.0.0.1 --directory out`. From the project root run `python tests/website.py` and `python tests/showcase.py` with Python Playwright and Chromium installed. Set SITE_URL to the served URL with trailing slash for a different host or path.

The installer is optional. Without both `website/public/ORB-0.1.0-x64-Setup.exe` and `website/public/ORB-0.1.0.sha256` at build time, the download area says Coming soon. For the original Linux cross-build, compare its SHA-256 to `website/ORB-0.1.0.sha256` before copying both into public. Recalculate the checksum for any new build. The existing Vercel deployment tracks a static release under `website/deploy/`, including the separately built installer. From `website/`, run `npm ci`, `npm run lint`, `npm run typecheck` and `npm run release` with Node 24. Release validates the installer against the pinned digest and refreshes the export. Test that directory with the browser suite before committing it alongside the source. Vercel serves this directory on pushes to main without installing the native dependencies. No web credentials are required.

For GitHub Pages select GitHub Actions as the Pages source. The manual **Publish ORB website** workflow checks the independently built installer against the pinned digest, sets SITE_PATH to /ORB and uploads only the exported site. Adjust SITE_PATH for a custom domain. The GitHub links use this repository and the owner's public profile.

Brand glyphs in `website/public/brands` come from Simple Icons. Trademarks belong to their respective owners. The mountain wallpaper was generated for the site.
