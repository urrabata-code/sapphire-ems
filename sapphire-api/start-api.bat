@echo off
cd /d "%~dp0"
title Sapphire EMS API - http://127.0.0.1:8000
set "PHP=php"
where php >nul 2>nul || set "PHP=C:\xampp\php\php.exe"
echo Sapphire EMS API running at http://127.0.0.1:8000/api/v1  (Ctrl+C to stop)
"%PHP%" artisan serve --host=127.0.0.1 --port=8000
pause
