@echo off
cd /d "%~dp0"
start "" http://localhost:8788
call npm run dev:full
pause
