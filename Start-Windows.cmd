@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 22+ is required for local AI. Opening the offline demo.
  start "" "%~dp0index.html"
  exit /b 1
)
title Qadam 5.0
set "QADAM_PORT=4184"
echo Qadam 5.0 opens at http://127.0.0.1:4184
echo Close this window when you are done.
node "%~dp0server.mjs" --open
pause
