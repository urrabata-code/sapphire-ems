# Sapphire EMS — Desktop App (Rust + Tauri 2)

Windows desktop client for Sapphire HR / EMS, built from the Stitch "Sapphire HR" design.
All data goes through the Laravel API in `../sapphire-api` (MySQL behind it).

## Prerequisites (one-time)

- **Node.js LTS** — https://nodejs.org
- **Rust** — https://rustup.rs (default options)
- **Microsoft C++ Build Tools** — https://visualstudio.microsoft.com/visual-cpp-build-tools/ → "Desktop development with C++"
- WebView2 is already included in Windows 10/11.

## Run

1. Start the API first (`../sapphire-api/start-api.bat`).
2. Double-click **`run-dev.bat`** — installs npm packages, compiles Rust and opens the app.
3. To build the Windows installer: double-click **`build-app.bat`** → `src-tauri\target\release\bundle\nsis\Sapphire EMS_1.0.0_x64-setup.exe`.

**API address.** On the sign-in screen click the server chip (e.g. "Local · 127.0.0.1:8000") to open **Server settings** and choose:
- **Local (this PC)** — `http://127.0.0.1:8000/api/v1` (`start-api.bat`)
- **Live** — `https://ems.sapphiretechnologies.us/api/v1`
- **Custom address** — any other server (https required for internet servers)

The choice is saved on the PC (`%APPDATA%\us.sapphiretechnologies.ems\config.json`) and kept after restarts. Switching signs you out, so a session is never sent to another server. `build-release.bat` makes the installer start on **Live** by default; `build-app.bat` starts on **Local**.

**Web app.** The same UI also runs in the browser, served by Laravel. `build-web.bat` builds it into `../sapphire-api/public/app`; open `http://127.0.0.1:8000/app/`. The web app signs in with a secure session cookie; the desktop app keeps its token in Rust memory.

## Screens (from the Stitch design)

| HR Admin role | Employee role |
|---|---|
| Company profile & events (edit profile, create / edit / delete events, RSVP counts) | Company & events (RSVP, add to calendar `.ics`) |
| Create event (live feed preview, audience, geofence impact) | My profile (photo upload, documents, assets, balances) |
| Employee directory + 3-column profile (leave / attendance / documents / assets tabs, reset password, deactivate) | Geo-fence check-in / check-out with live radar + history |
| Register / edit employee (personal, employment + geofence, payroll, RBAC) | My leave entitlements + history (withdraw pending) |
| Geo-fenced attendance: policy settings, daily log, CSV export | Request leave (live policy check, backup colleague, document upload) |
| Leave types & policies + approval queue (approve / decline with note) | Notifications, change password |
| RBAC & policies: geofence zones, departments, shifts | |

Navigation is decided by the signed-in role: HR Admins see only the admin screens, employees see only the self-service screens.

## Security design

- The Sanctum token is held **only in Rust memory** (`src-tauri/src/api.rs`) — never in JavaScript, localStorage or on disk. Closing the app or signing out ends the session.
- The web view can only call API *paths*; Rust refuses any URL that would send the token to another host.
- Strict Content-Security-Policy (no inline scripts, no remote scripts); fonts and icons are bundled locally.
- Geofence verification and leave rules are enforced by the API, not the UI.

## Check-in location

Check-in uses Windows location services. Turn on **Settings → Privacy & security → Location** and **Let desktop apps access your location**. HR can set a zone's centre to their current position from Geo-Fence Attendance → *Use my current location as zone center*.

## Project layout

```
src/                 web UI (Vite + Tailwind, design tokens from Stitch)
  views/             one file per screen
  api.js             calls into Rust commands
src-tauri/src/api.rs secure HTTP bridge (reqwest + token vault)
src-tauri/tauri.conf.json  window, CSP, installer settings
```
