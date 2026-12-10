@echo off
rem Qadam with a Groq cloud model on this computer (not for the jury's Docker image).
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-groq.ps1"
