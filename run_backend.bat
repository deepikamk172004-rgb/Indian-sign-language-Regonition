@echo off
title Hermes Sign Studio - Backend API
cd /d "%~dp0"

if not exist ".venv\Scripts\activate.bat" (
    echo [ERROR] Virtual environment not found!
    echo Please run 'setup.bat' first to install required packages.
    echo.
    pause
    exit /b 1
)

call .venv\Scripts\activate.bat
echo Starting Backend API on http://localhost:8000 ...
uvicorn server:app --host 0.0.0.0 --port 8000 --reload
pause
