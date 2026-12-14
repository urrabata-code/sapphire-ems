@echo off
cd /d "%~dp0"
title Sapphire EMS - build web app into Laravel
where node >nul 2>nul || (echo [!] Node.js not found. Install the LTS from https://nodejs.org & pause & exit /b 1)
if not exist node_modules ( call npm install || (pause & exit /b 1) )
call npm run build:web || (pause & exit /b 1)
echo.
echo Done. The web app is in ..\sapphire-api\public\app
echo Open http://127.0.0.1:8000/app/ while start-api.bat is running.
pause
