# Servers Started

## ✅ Configuration Updated

**Frontend `.env.local` updated:**
- Changed from: `https://ai-learning-backend-d37t.onrender.com`
- Changed to: `http://localhost:5000`

## 🚀 Servers Status

Both servers have been started in background jobs.

### Backend Server
- **Location:** `backend/`
- **Port:** 5000
- **Status:** Starting...
- **Health Check:** `http://localhost:5000/api/health`

### Frontend Server
- **Location:** `v0-ai-learning-platform/`
- **Port:** 3000 (default)
- **Status:** Starting...
- **URL:** `http://localhost:3000`

## ⏱️ Wait Time

Please wait 10-15 seconds for both servers to fully start, then:

1. **Test Backend:** Open `http://localhost:5000/api/health`
   - Should return: `{"status":"OK","timestamp":"..."}`

2. **Test Frontend:** Open `http://localhost:3000`
   - Should show your Next.js application

## 🧪 Run Tests

Once both servers are running, test the system:

```bash
node test_local_system.js
```

## 📊 Check Server Status

**Backend:**
```bash
curl http://localhost:5000/api/health
```

**Frontend:**
- Open browser to `http://localhost:3000`

## 🐛 If Servers Don't Start

**Check background jobs:**
```powershell
Get-Job
Get-Job | Receive-Job
```

**View job output:**
```powershell
Get-Job | Receive-Job -Keep
```

**Restart manually:**
- Open two separate terminal windows
- Terminal 1: `cd backend && node server.js`
- Terminal 2: `cd v0-ai-learning-platform && npm run dev`

