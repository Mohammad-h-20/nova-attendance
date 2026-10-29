@echo off
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File "%~dp0Control.ps1" -Action Status
pause
