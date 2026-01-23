# Quick Start Guide - Run Both Servers

## ⚠️ Issue Detected

The servers were started but may have failed due to missing environment variables.

## 🔧 Quick Fix

### Step 1: Create Backend .env File

Create `backend/.env` file with:
```env
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_secret_key_minimum_32_characters
PORT=5000
```

**Example:**
```env
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/database?retryWrites=true&w=majority
JWT_SECRET=my_super_secret_jwt_key_12345678901234567890
PORT=5000
```

### Step 2: Create Frontend .env.local File

Create `v0-ai-learning-platform/.env.local` file with:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

### Step 3: Start Servers Manually

**Open TWO terminal windows:**

**Terminal 1 - Backend:**
```bash
cd backend
node server.js
```

You should see:
```
✅ MongoDB Connected
🚀 Server running on port 5000
📍 Health check: http://localhost:5000/api/health
```

**Terminal 2 - Frontend:**
```bash
cd v0-ai-learning-platform
npm run dev
```

You should see:
```
▲ Next.js 16.0.10
- Local:        http://localhost:3000
```

## ✅ Verify Servers Are Running

1. **Backend:** Open `http://localhost:5000/api/health` in browser
   - Should return: `{"status":"OK","timestamp":"..."}`

2. **Frontend:** Open `http://localhost:3000` in browser
   - Should show your Next.js application

## 🧪 Test the System

Once both servers are running:

1. Open `http://localhost:3000`
2. Test signup flow
3. Test login flow
4. Test course loading
5. Check browser console (F12) for any errors

Or run automated tests:
```bash
node test_local_system.js
```

## 🐛 Troubleshooting

### Backend Error: "MONGO_URI environment variable is not set"
- **Fix:** Create `backend/.env` file with MONGO_URI

### Backend Error: "MongoDB Connection Failed"
- **Fix:** Check MongoDB connection string is correct
- **Fix:** Ensure MongoDB Atlas allows your IP address

### Frontend Error: "Cannot connect to backend"
- **Fix:** Ensure backend is running on port 5000
- **Fix:** Check `.env.local` has correct URL

### Port Already in Use
- **Backend (5000):** Kill process: `netstat -ano | findstr :5000` then `taskkill /PID <pid> /F`
- **Frontend (3000):** Kill process: `netstat -ano | findstr :3000` then `taskkill /PID <pid> /F`

## 📝 Summary

**Current Status:** Servers need environment variables to start

**Required Files:**
1. `backend/.env` - MongoDB URI and JWT secret
2. `v0-ai-learning-platform/.env.local` - API URL

**Once files are created, start servers manually in separate terminals.**

