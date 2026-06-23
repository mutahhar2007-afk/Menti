@echo off
title Menti Habit Tracker
color 0d
echo.
echo   ============================================
echo      MENTI HABIT TRACKER
echo   ============================================
echo.
echo   Starting your app... please wait.
echo.

cd /d "%~dp0"

REM --- Start the local server (minimized, stays open while you use the app) ---
start "Menti Server" /min cmd /c "npx http-server -p 8000 -c-1"

REM --- Give the server a few seconds to boot ---
timeout /t 4 /nobreak >nul

REM --- Open Menti as a clean phone-sized app window (no tabs / address bar) ---
set CHROME="C:\Program Files\Google\Chrome\Application\chrome.exe"
if not exist %CHROME% set CHROME="C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"

REM Dedicated app profile = always loads fresh, feels like an installed app
set MENTIPROFILE=%LOCALAPPDATA%\MentiApp

if exist %CHROME% (
    start "" %CHROME% --app=http://localhost:8000 --user-data-dir="%MENTIPROFILE%" --window-size=430,860 --window-position=120,40 --no-first-run --no-default-browser-check
) else (
    REM Fallback: open in your default browser
    start http://localhost:8000
)

echo.
echo   ============================================
echo      Menti is now OPEN in a phone-sized window.
echo.
echo      Keep THIS black window open while using it.
echo      Close it when you're done to stop Menti.
echo   ============================================
echo.
echo   Press any key to STOP Menti and close...
pause >nul

REM --- Clean shutdown of the server when user closes ---
taskkill /FI "WINDOWTITLE eq Menti Server*" /T /F >nul 2>&1
