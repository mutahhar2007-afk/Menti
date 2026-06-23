@echo off
title Push Menti to GitHub (mutahharimran265-cloud)
color 0d
cd /d "%~dp0"
echo.
echo   ==================================================================
echo     PUSH MENTI TO  github.com/mutahharimran265-cloud/Menti
echo   ==================================================================
echo.
echo   This PC is logged into a different GitHub account, so you need a
echo   token for the mutahharimran265-cloud account (one time):
echo.
echo     1) Sign in to GitHub as  mutahharimran265-cloud
echo     2) Settings -^> Developer settings -^> Personal access tokens
echo        -^> Tokens (classic) -^> Generate new token
echo     3) Tick the  "repo"  box, generate, and COPY the token
echo.
set /p TOK=  Paste the token here and press Enter:
echo.
echo   Pushing...
git push https://%TOK%@github.com/mutahharimran265-cloud/Menti.git main
echo.
echo   Turning on the free auto-updating website (GitHub Pages)...
curl -s -o nul -X POST -H "Authorization: token %TOK%" -H "Accept: application/vnd.github+json" "https://api.github.com/repos/mutahharimran265-cloud/Menti/pages" -d "{\"source\":{\"branch\":\"main\",\"path\":\"/\"}}"
echo.
echo   ==================================================================
echo     DONE (give Pages ~1 minute the first time).
echo     Your permanent phone link (works on ANY phone, auto-updates):
echo.
echo        https://mutahharimran265-cloud.github.io/Menti/
echo   ==================================================================
echo.
pause
