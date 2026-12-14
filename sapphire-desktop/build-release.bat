@echo off
cd /d "%~dp0"
title Sapphire EMS Desktop - build RELEASE installer (live API)
where node >nul 2>nul || (echo [!] Node.js not found. Install the LTS from https://nodejs.org & pause & exit /b 1)
where cargo >nul 2>nul || (echo [!] Rust not found. Install from https://rustup.rs & pause & exit /b 1)
if not exist node_modules ( call npm install || (pause & exit /b 1) )
set "SAPPHIRE_API_URL=https://ems.sapphiretechnologies.us/api/v1"
echo Building installer that connects to %SAPPHIRE_API_URL%
call npm run tauri build || (pause & exit /b 1)
explorer "%~dp0src-tauri\target\release\bundle\nsis"
pause
