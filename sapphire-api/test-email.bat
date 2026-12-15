@echo off
cd /d "%~dp0"
title Sapphire EMS - send a test email
set "PHP=php"
where php >nul 2>nul || set "PHP=C:\xampp\php\php.exe"
"%PHP%" artisan config:clear >nul
set /p TO=Send a test email to (address): 
"%PHP%" artisan sapphire:test-mail %TO%
echo.
pause
