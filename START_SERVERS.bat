@echo off
REM Start both servers in separate windows

echo Starting AI Learning Platform...
echo.

REM Kill any existing node processes
taskkill /F /IM node.exe 2>nul
timeout /t 2

REM Start backend in a new window
echo Starting Backend Server (Port 5000)...
start cmd /k "cd /D C:\Users\adity\OneDrive\Desktop\ai ed platform\backend && npm start"

REM Wait for backend to start
timeout /t 5

REM Start frontend in a new window
echo Starting Frontend Server (Port 3000)...
start cmd /k "cd /D C:\Users\adity\OneDrive\Desktop\ai ed platform\v0-ai-learning-platform && npm run dev"

timeout /t 5

echo.
echo ============================================
echo Both servers should now be running:
echo.
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:3000
echo Signup:   http://localhost:3000/signup
echo.
echo ============================================

timeout /t 5
