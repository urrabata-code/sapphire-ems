@echo off
cd /d "%~dp0"
title Sapphire EMS - apply database updates
set "PHP=php"
where php >nul 2>nul || set "PHP=C:\xampp\php\php.exe"
echo Applying new migrations (your existing data is kept)...
"%PHP%" artisan migrate --force || (pause & exit /b 1)
"%PHP%" artisan optimize:clear
echo.
echo Done. The running API picks up the changes automatically.
pause
