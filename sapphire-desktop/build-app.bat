@echo off
cd /d "%~dp0"
title Sapphire EMS Desktop - build installer (LOCAL API)
where node >nul 2>nul || (echo [!] Node.js not found. Install the LTS from https://nodejs.org & pause & exit /b 1)
where cargo >nul 2>nul || (echo [!] Rust not found. Install from https://rustup.rs & pause & exit /b 1)
if not exist node_modules ( call npm install || (pause & exit /b 1) )
call npm run tauri build || (pause & exit /b 1)
echo.
echo Done. Installer: %~dp0src-tauri\target\release\bundle\nsis
explorer "%~dp0src-tauri\target\release\bundle\nsis"
pause
