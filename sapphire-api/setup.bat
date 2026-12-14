@echo off
setlocal
cd /d "%~dp0"
title Sapphire EMS - First-time API setup

set "PHP=php"
where php >nul 2>nul || set "PHP=C:\xampp\php\php.exe"
if not exist "%PHP%" where php >nul 2>nul || (echo [!] PHP not found. Add C:\xampp\php to your PATH. & pause & exit /b 1)

where composer >nul 2>nul || (echo [!] Composer not found. Install it from https://getcomposer.org/Composer-Setup.exe and run this again. & pause & exit /b 1)

echo [1/5] Installing PHP packages (composer install)...
call composer install --no-interaction --prefer-dist --optimize-autoloader || goto :fail

echo [2/5] Preparing .env ...
if not exist .env copy .env.example .env >nul
findstr /R /C:"^APP_KEY=base64" .env >nul || "%PHP%" artisan key:generate --force || goto :fail

echo [3/5] Creating MySQL database sapphire_ems (XAMPP MySQL must be running)...
set "MYSQL=C:\xampp\mysql\bin\mysql.exe"
if exist "%MYSQL%" ( "%MYSQL%" -u root -e "CREATE DATABASE IF NOT EXISTS sapphire_ems CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;" ) else ( echo     mysql.exe not found - create the database sapphire_ems in phpMyAdmin if the next step fails. )

echo [4/5] Running migrations...
"%PHP%" artisan migrate --force || goto :fail

echo [5/5] Seeding demo data (first run only)...
if not exist storage\app\.seeded ( "%PHP%" artisan db:seed --force && echo seeded> storage\app\.seeded ) else ( echo     Already seeded - skipped. Use reset-database.bat to start over. )

echo.
echo Setup complete. Start the API with start-api.bat
pause
exit /b 0

:fail
echo.
echo [!] Setup failed - see the messages above.
pause
exit /b 1
