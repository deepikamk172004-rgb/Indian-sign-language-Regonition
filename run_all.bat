@echo off
title Hermes Sign Studio - Full Stack Launcher
cd /d "%~dp0"

if exist "C:\Program Files\nodejs\node.exe" set "PATH=%PATH%;C:\Program Files\nodejs"
if exist "%LOCALAPPDATA%\Programs\nodejs\node.exe" set "PATH=%PATH%;%LOCALAPPDATA%\Programs\nodejs"

echo Launching 3D Website Backend, Streamlit Studio, and Desktop HUD...
start "Hermes 3D Website Backend" cmd /c run_backend.bat
start "Hermes Streamlit Studio" cmd /c run_frontend.bat
timeout /t 3 >nul
start "" http://localhost:8000/
echo All systems launched! Open http://localhost:8000/ for 3D Website or http://localhost:8501 for Streamlit.
