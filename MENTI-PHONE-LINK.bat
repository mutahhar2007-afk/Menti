@echo off
title Menti - Phone Link
color 0d
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "tools\phone-link.ps1"
pause
