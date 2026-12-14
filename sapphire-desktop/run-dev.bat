@echo off
cd /d "%~dp0"
title Sapphire EMS Desktop - dev
where node >nul 2>nul || (echo [!] Node.js not found. Install the LTS from https://nodejs.org & pause & exit /b 1)
where cargo >nul 2>nul || (echo [!] Rust not found. Install from https://rustup.rs & pause & exit /b 1)
if not exist node_modules ( echo Installing npm packages... & call npm install || (pause & exit /b 1) )
echo Starting Sapphire EMS (first run compiles Rust - this can take a few minutes)...
call npm run tauri dev
pause
