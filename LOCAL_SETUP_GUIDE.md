# Local Development Setup Guide

## Quick Start

### 1. Backend Setup

1. Navigate to `backend/` directory
2. Create `.env` file with:
   ```
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret_key
   PORT=5000
   ```
3. Install dependencies (if not already):
   ```bash
   npm install
   ```
4. Start backend:
   ```bash
   npm run dev
   ```
   Or:
   ```bash
   node server.js
   ```

### 2. Frontend Setup

1. Navigate to `v0-ai-learning-platform/` directory
2. **Create `.env.local` file** with:
   ```
   NEXT_PUBLIC_API_URL=http://localhost:5000
   ```
3. Install dependencies (if not already):
   ```bash
   npm install
   ```
   Or if using pnpm:
   ```bash
   pnpm install
   ```
4. Start frontend:
   ```bash
   npm run dev
   ```
   Or:
   ```bash
   pnpm dev
   ```

### 3. Test the System

Run the test script:
```bash
node test_local_system.js
```

Or manually test:
1. Open browser to `http://localhost:3000` (or Next.js default port)
2. Test signup flow
3. Test login flow
4. Test course loading
5. Check browser console for errors

## Environment Variables

### Backend (.env)
- `MONGO_URI` - MongoDB connection string (required)
- `JWT_SECRET` - Secret key for JWT tokens (required)
- `PORT` - Server port (defaults to 5000)

### Frontend (.env.local)
- `NEXT_PUBLIC_API_URL` - Backend API URL (defaults to http://localhost:5000)

## Troubleshooting

### Backend won't start
- Check if MongoDB connection string is correct
- Ensure PORT 5000 is not already in use
- Check console for error messages

### Frontend can't connect to backend
- Verify backend is running on http://localhost:5000
- Check `.env.local` file exists and has correct URL
- Restart Next.js dev server after creating `.env.local`

### CORS errors
- Backend CORS is configured for all origins
- If issues persist, check backend server logs

