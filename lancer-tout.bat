@echo off
echo ========================================
echo   LANCEMENT BACKEND + FRONTEND
echo ========================================
echo.
echo Ce script va ouvrir 2 fenetres:
echo - Terminal 1: Backend (port 5000)
echo - Terminal 2: Frontend (port 3000)
echo.
pause

start "Backend - Port 5000" cmd /k "cd /d %~dp0backend && npm run dev"
timeout /t 3 /nobreak >nul
start "Frontend - Port 3000" cmd /k "cd /d %~dp0frontend && http-server -p 3000 -o"

echo.
echo Les deux serveurs sont en cours de demarrage...
echo.
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Fermez les fenetres pour arreter les serveurs.
echo.
pause

