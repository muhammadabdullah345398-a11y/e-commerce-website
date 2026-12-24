@echo off
title ATELIER NOIR - E-Commerce Website
cd /d "%~dp0"

echo ==================================================
echo   ATELIER NOIR - Setup & Launch
echo ==================================================
echo.

if not exist "public\images\hero-banner.jpg" (
    echo [1/5] Copying generated fashion photos...
    powershell -ExecutionPolicy Bypass -File ".\scripts\setup-assets.ps1"
)

if not exist "node_modules" (
    echo [2/5] Installing npm packages (first time takes a few minutes)...
    call npm install
    if errorlevel 1 (
        echo ERROR: npm install failed. Check your internet connection.
        pause
        exit /b 1
    )
)

if not exist ".env" (
    echo [3/5] Creating .env from .env.example...
    copy ".env.example" ".env" >nul
    echo.
    echo IMPORTANT: Please open .env and set your MySQL DATABASE_URL, then run this file again!
    echo Example for XAMPP: DATABASE_URL="mysql://root:@localhost:3306/atelier_noir"
    notepad ".env"
    pause
    exit /b 0
)

echo [4/5] Syncing Prisma client...
call npm run db:generate

echo [5/5] Starting development server...
echo Open your browser at: http://localhost:3000
echo Admin Dashboard at:   http://localhost:3000/admin
start "" "http://localhost:3000"
call npm run dev
pause
