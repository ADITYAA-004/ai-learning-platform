# Fix: Network Error on Signup/Login

## Problem
**Error:** "Network error. Please try again."  
**Cause:** Backend server is not running on port 5000

## Solution

### Step 1: Start Backend Server

Open a **NEW PowerShell terminal** and run:

```powershell
cd "C:\Users\adity\OneDrive\Desktop\ai ed platform\backend"
node server.js
```

**Expected Output:**
```
✅ MongoDB Connected
🚀 Server running on port 5000
📍 Health check: http://localhost:5000/api/health
```

### Step 2: Verify Backend is Running

**Test in browser:** `http://localhost:5000/api/health`

**Should return:**
```json
{"status":"OK","timestamp":"2026-01-13T..."}
```

### Step 3: Test Signup Again

1. Go to `http://localhost:3000`
2. Try signup again
3. Check browser console (F12) - you should see API requests

## Keep Both Servers Running

You need **TWO separate terminal windows**:

**Terminal 1 - Backend (Port 5000):**
```powershell
cd backend
node server.js
```

**Terminal 2 - Frontend (Port 3000):**
```powershell
cd v0-ai-learning-platform
npm run dev
```

## Improved Error Message

The error message has been updated to be more helpful:
- **Before:** "Network error. Please try again."
- **After:** "Cannot connect to backend at http://localhost:5000. Is the server running?"

This makes it clear when the backend is not running.

## Troubleshooting

### Backend won't start
- **Check:** Is MongoDB connection string correct in `backend/.env`?
- **Check:** Is port 5000 already in use?
- **Check:** Are dependencies installed? (`npm install` in backend folder)

### Still getting network error
1. Verify backend is running: `http://localhost:5000/api/health`
2. Check browser console (F12) for detailed error
3. Verify `.env.local` has: `NEXT_PUBLIC_API_URL=http://localhost:5000`
4. Restart frontend server after checking

## Status

✅ **Error handling improved** - Better error messages  
⏳ **Backend needs to be started** - Follow Step 1 above

Once backend is running, signup/login should work!
