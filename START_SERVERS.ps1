# START SERVERS SCRIPT
# Run this to start both backend and frontend servers

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "   🚀 Starting LMS Platform Servers" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Kill any existing node processes
Write-Host "🧹 Cleaning up existing node processes..." -ForegroundColor Yellow
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

# Start backend in new window
Write-Host "🔧 Starting Backend Server (Port 5000)..." -ForegroundColor Green
Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-Command",
    "cd 'C:\Users\adity\OneDrive\Desktop\ai ed platform\backend'; Write-Host '`n🔧 BACKEND SERVER`n' -ForegroundColor Green; npm start"
)

Start-Sleep -Seconds 3

# Start frontend in new window  
Write-Host "🎨 Starting Frontend Server (Port 3000)..." -ForegroundColor Green
Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-Command",
    "cd 'C:\Users\adity\OneDrive\Desktop\ai ed platform\v0-ai-learning-platform'; Write-Host '`n🎨 FRONTEND SERVER`n' -ForegroundColor Cyan; npm run dev"
)

Start-Sleep -Seconds 2

Write-Host "`n✅ Both servers starting..." -ForegroundColor Green
Write-Host "📍 Backend:  http://localhost:5000" -ForegroundColor White
Write-Host "📍 Frontend: http://localhost:3000" -ForegroundColor White
Write-Host "`nℹ️  Check the new PowerShell windows for server logs`n" -ForegroundColor Yellow
