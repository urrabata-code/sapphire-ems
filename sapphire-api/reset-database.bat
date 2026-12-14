@echo off
cd /d "%~dp0"
set "PHP=php"
where php >nul 2>nul || set "PHP=C:\xampp\php\php.exe"
echo This DELETES all data in sapphire_ems and reloads the demo data.
set /p OK=Type YES to continue: 
if /I not "%OK%"=="YES" exit /b 0
"%PHP%" artisan migrate:fresh --seed --force
echo seeded> storage\app\.seeded
pause
