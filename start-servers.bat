@echo off
REM Minimal Stable Version - Auto Start Script
echo.
echo ╔═══════════════════════════════════════════════════════════╗
echo ║    MINIMAL STABLE ED-TECH PLATFORM - AUTO START v1.0     ║
echo ╚═══════════════════════════════════════════════════════════╝
echo.

echo [1/3] Starting Backend Server...
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
cd backend
start cmd /k "npm start"
timeout /t 3 /nobreak

echo [2/3] Backend server starting in new window...
cd ..

echo [3/3] Starting Frontend Server...
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
cd v0-ai-learning-platform
start cmd /k "npm run dev"
timeout /t 2 /nobreak

echo.
echo ✅ Both servers starting...
echo.
echo 📊 Expected Output:
echo    Backend:  Server running on http://localhost:5000
echo    Frontend: Ready on http://localhost:3000
echo.
echo 🌐 Open Browser: http://localhost:3000
echo.
echo 💡 Tips:
echo    - Create Instructor Account First
echo    - Then Create a Course
echo    - Upload Video (MP4) and PDF
echo    - Login as Student to Enroll
echo    - View Course Content
echo.
echo 📖 Full Guide: See MINIMAL_STABLE_COMPLETE.md
echo.
pause
