@echo off
title Hermes 3D Sign Studio
cd /d "%~dp0"

echo =========================================================================
echo   Hermes 3D Sign Studio Pro
echo   PeachWeb 3D Website - Threlte - Theatre.js - Spline 3D - 42 Gestures
echo =========================================================================
echo.

if exist ".venv\Scripts\activate.bat" (
    echo [1/2] Activating Python Virtual Environment...
    call .venv\Scripts\activate.bat
    echo [2/2] Launching 3D Web Studio Server on http://localhost:8000 ...
    start "" http://localhost:8000/
    python -m uvicorn server:app --host 0.0.0.0 --port 8000 --reload
) else (
    echo [Notice] Python virtual environment (.venv) not found.
    echo Launching high-speed zero-dependency local web server on port 8000...
    timeout /t 1 >nul
    start "" http://localhost:8000/
    python -m http.server 8000 --directory "%~dp0frontend"
)

pause
