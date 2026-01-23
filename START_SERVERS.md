# Starting Backend and Frontend Servers

## Current Status

Both servers have been started in the background. However, they may need environment variables to run properly.

## Backend Server

**Location:** `backend/`  
**Port:** 5000  
**Status:** Starting...

**Required Environment Variables:**
- `MONGO_URI` - MongoDB connection string
- `JWT_SECRET` - JWT secret key

**If backend fails to start:**
1. Check if `.env` file exists in `backend/` directory
2. Verify MONGO_URI and JWT_SECRET are set
3. Check console output for errors

## Frontend Server

**Location:** `v0-ai-learning-platform/`  
**Port:** 3000 (default Next.js port)  
**Status:** Starting...

**Required Environment Variables:**
- `NEXT_PUBLIC_API_URL` - Should be `http://localhost:5000`

**If frontend fails to start:**
1. Check if `.env.local` file exists in `v0-ai-learning-platform/` directory
2. Verify NEXT_PUBLIC_API_URL is set to `http://localhost:5000`
3. Check console output for errors

## Manual Start Instructions

If the background processes didn't start correctly, you can start them manually:

### Terminal 1 - Backend:
```bash
cd backend
node server.js
```

### Terminal 2 - Frontend:
```bash
cd v0-ai-learning-platform
npm run dev
```

## Verify Servers Are Running

### Backend:
- Open browser: `http://localhost:5000/api/health`
- Should return: `{ status: 'OK', timestamp: '...' }`

### Frontend:
- Open browser: `http://localhost:3000`
- Should show the Next.js application

## Troubleshooting

### Backend won't start:
- **Error:** `MONGO_URI environment variable is not set`
  - **Fix:** Create `backend/.env` file with MONGO_URI and JWT_SECRET

- **Error:** `MongoDB Connection Failed`
  - **Fix:** Check MongoDB connection string is correct
  - **Fix:** Ensure MongoDB Atlas allows connections from your IP

### Frontend won't start:
- **Error:** Port 3000 already in use
  - **Fix:** Kill process using port 3000 or use different port

- **Error:** Cannot connect to backend
  - **Fix:** Ensure backend is running on port 5000
  - **Fix:** Check `.env.local` has `NEXT_PUBLIC_API_URL=http://localhost:5000`

## Next Steps

1. Check if both servers started successfully
2. Open `http://localhost:3000` in browser
3. Test signup/login flows
4. Check browser console for any errors
5. Run test script: `node test_local_system.js`

