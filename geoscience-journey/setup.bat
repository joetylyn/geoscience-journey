@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js not found. Installing Node.js LTS with winget...
  winget install -e --id OpenJS.NodeJS.LTS
  echo Close this window, then run setup.bat again.
  pause
  exit /b
)
call npm install
call npm run db:local
echo.
echo Setup done. Now run run.bat
pause
