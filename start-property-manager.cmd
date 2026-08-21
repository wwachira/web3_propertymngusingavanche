@echo off
setlocal
cd /d "%~dp0"

where docker >nul 2>nul
if errorlevel 1 (
  echo Docker Desktop is not installed or Docker is not available in PATH.
  pause
  exit /b 1
)

echo Starting Property Management System...
docker compose up -d --build
if errorlevel 1 (
  echo.
  echo Startup failed. Make sure Docker Desktop is running, then try again.
  pause
  exit /b 1
)

echo.
echo Property Management System is ready at http://localhost:5173
start "" "http://localhost:5173"
timeout /t 3 >nul

