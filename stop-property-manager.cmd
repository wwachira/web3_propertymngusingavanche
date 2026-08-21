@echo off
setlocal
cd /d "%~dp0"
echo Stopping Property Management System...
docker compose down
echo Done. Database and uploaded-file volumes were preserved.
pause

