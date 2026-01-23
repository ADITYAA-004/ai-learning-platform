# Kill existing node processes
Write-Host "Stopping existing node processes..."
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

Write-Host "Starting Backend Server..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'c:\Users\adity\OneDrive\Desktop\ai ed platform\backend'; npm start"

Start-Sleep -Seconds 3

Write-Host "Starting Frontend Server..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'c:\Users\adity\OneDrive\Desktop\ai ed platform\v0-ai-learning-platform'; npm run dev"

Start-Sleep -Seconds 2

Write-Host "`nServers starting in separate windows..."
Write-Host "Backend: http://localhost:5000"
Write-Host "Frontend: http://localhost:3000"
