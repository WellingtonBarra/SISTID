@echo off
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel% equ 0 (
  start "SISTD - Servidor" cmd /k py -m http.server 8000
) else (
  where python >nul 2>nul
  if errorlevel 1 (
    echo Use o Live Server do VS Code no index.html.
    pause
    exit /b 1
  )
  start "SISTD - Servidor" cmd /k python -m http.server 8000
)
timeout /t 2 /nobreak >nul
start "" http://localhost:8000/
