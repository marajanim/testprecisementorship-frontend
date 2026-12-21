@echo off
title Precise Mentorship - local website
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Install the LTS version from https://nodejs.org then run this again.
  pause
  exit /b 1
)
if not exist node_modules\dompurify (
  echo Installing packages. This only happens the first time...
  call npm install --legacy-peer-deps --no-audit --no-fund
  if errorlevel 1 (
    echo Package install failed.
    pause
    exit /b 1
  )
)
if not exist .env.local copy .env.example .env.local >nul
echo.
echo Starting the website at http://localhost:3000  ^(close this window to stop^)
call npm run dev
pause
