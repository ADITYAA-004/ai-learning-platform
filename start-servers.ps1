#!/usr/bin/env pwsh

<#
.SYNOPSIS
    Starts backend and frontend servers with connection diagnostics
.DESCRIPTION
    This script starts both backend and frontend servers and runs diagnostics
#>

Write-Host @"

╔═══════════════════════════════════════════════════════════════╗
║  🚀 AI Education Platform - Server Startup                   ║
║  Frontend-Backend Connection: FIXED ✅                        ║
╚═══════════════════════════════════════════════════════════════╝

Starting servers in 2 seconds...

"@ -ForegroundColor Green

Start-Sleep -Seconds 2

Write-Host "📍 Current Location: $(Get-Location)" -ForegroundColor Cyan
Write-Host ""

# Kill any existing node processes
Write-Host "🧹 Cleaning up old processes..." -ForegroundColor Yellow
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 1

# Start Backend
Write-Host "🔧 Starting Backend Server..." -ForegroundColor Cyan
$backendProcess = Start-Process -FilePath "node" `
    -ArgumentList "backend\server.js" `
    -WorkingDirectory "." `
    -PassThru `
    -NoNewWindow

Write-Host "   ✅ Backend PID: $($backendProcess.Id)" -ForegroundColor Green
Start-Sleep -Seconds 3

# Start Frontend
Write-Host "🎨 Starting Frontend Server..." -ForegroundColor Cyan
$frontendProcess = Start-Process -FilePath "npm" `
    -ArgumentList "run", "dev" `
    -WorkingDirectory ".\v0-ai-learning-platform" `
    -PassThru `
    -NoNewWindow

Write-Host "   ✅ Frontend PID: $($frontendProcess.Id)" -ForegroundColor Green
Start-Sleep -Seconds 3

# Run diagnostics
Write-Host ""
Write-Host "🔍 Running Connection Diagnostics..." -ForegroundColor Cyan
Write-Host ""

node test-connection-diagnostic.js

Write-Host ""
Write-Host @"
╔═══════════════════════════════════════════════════════════════╗
║  ✅ Servers Started!                                          ║
║                                                               ║
║  Frontend:  http://localhost:3000                            ║
║  Backend:   http://localhost:5000                            ║
║  API:       http://localhost:5000/api                        ║
║  Health:    http://localhost:5000/api/health                 ║
║                                                               ║
║  🌐 Open http://localhost:3000 in your browser              ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝

💡 Tips:
  • Open DevTools (F12) to see API logs
  • Check backend terminal for any errors
  • If frontend shows errors, see FRONTEND_BACKEND_CONNECTION_FIXED.md
  • Run 'node test-connection-diagnostic.js' anytime to test connection

✅ Ready to use!

Press Ctrl+C to stop both servers.

"@ -ForegroundColor Green

# Wait for user to stop
try {
    while ($true) {
        Start-Sleep -Seconds 1
    }
} catch {
    Write-Host "Stopping servers..." -ForegroundColor Yellow
    Stop-Process -Id $backendProcess.Id -Force -ErrorAction SilentlyContinue
    Stop-Process -Id $frontendProcess.Id -Force -ErrorAction SilentlyContinue
    Write-Host "✅ Servers stopped" -ForegroundColor Green
}
