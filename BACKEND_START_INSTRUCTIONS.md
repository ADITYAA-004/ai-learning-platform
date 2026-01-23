# Backend Server Not Running

## Issue
The backend server is not running on port 5000, which is causing the "Network error" when trying to signup/login.

## Solution

### Start the Backend Server

**Option 1: PowerShell Window (Recommended)**
1. Open a new PowerShell terminal
2. Navigate to backend directory:
   ```powershell
   cd "C:\Users\adity\OneDrive\Desktop\ai ed platform\backend"
   ```
3. Start the server:
   ```powershell
   node server.js
   ```

**Option 2: Command Prompt**
1. Open Command Prompt
2. Navigate to backend directory:
   ```cmd
   cd "C:\Users\adity\OneDrive\Desktop\ai ed platform\backend"
   ```
3. Start the server:
   ```cmd
   node server.js
   ```

### Verify Backend is Running

You should see:
```
✅ MongoDB Connected
🚀 Server running on port 5000
📍 Health check: http://localhost:5000/api/health
```

### Test Backend

Open in browser: `http://localhost:5000/api/health`

Should return: `{"status":"OK","timestamp":"..."}`

## Keep Both Servers Running

You need **TWO terminal windows**:

**Terminal 1 - Backend:**
```powershell
cd "C:\Users\adity\OneDrive\Desktop\ai ed platform\backend"
node server.js
```

**Terminal 2 - Frontend:**
```powershell
cd "C:\Users\adity\OneDrive\Desktop\ai ed platform\v0-ai-learning-platform"
npm run dev
```

## After Starting Backend

1. Wait 2-3 seconds for server to start
2. Refresh your browser at `http://localhost:3000`
3. Try signup again
4. Check browser console (F12) - should see API requests

## Error Message Updated

The error message has been improved to show:
- "Cannot connect to backend at http://localhost:5000. Is the server running?"

This makes it clear when the backend is not running.
