# API Connection Test Guide

## Current Configuration

### Frontend (Next.js)
- **Port**: 3000
- **API Base URL**: `http://localhost:5000/api` (from .env.local)
- **Environment Variable**: `NEXT_PUBLIC_API_URL`

### Backend (Express)
- **Port**: 5000
- **CORS Origins**: `http://localhost:3000`
- **API Routes**: `/api/courses`, `/api/auth`, etc.

## Testing Checklist

### 1. Verify Backend is Running
```bash
# Test health check endpoint
curl http://localhost:5000/api/health
# Expected: {"status":"OK","timestamp":"..."}
```

### 2. Test Courses API (Backend Only)
```bash
# Test get all courses (should be public)
curl http://localhost:5000/api/courses
# Expected: {"success":true,"count":14,"courses":[...]}
```

### 3. Test Courses API with CORS Headers
```bash
# Test with Origin header
curl -H "Origin: http://localhost:3000" http://localhost:5000/api/courses
# Check response headers include Access-Control-Allow-Origin
```

### 4. Check Environment Variables (Frontend)
Open browser console at http://localhost:3000 and you should see:
```
⚙️ API Configuration: {
  API_BASE_URL: "http://localhost:5000/api",
  envValue: "http://localhost:5000/api",
  hasEnvVariable: true
}
```

If `hasEnvVariable` is false, you need to restart Next.js server.

### 5. Test Frontend API Call
Open http://localhost:3000/courses and check console:
```
🌐 API Request: {
  baseUrl: "http://localhost:5000/api",
  endpoint: "/courses",
  fullUrl: "http://localhost:5000/api/courses",
  method: "GET",
  ...
}
```

## Common Issues & Solutions

### Issue 1: "Failed to fetch courses"
**Symptoms**: Console shows TypeError: Failed to fetch

**Solutions**:
1. **Backend not running**: Start backend with `cd backend && npm start`
2. **Wrong port**: Backend should be on port 5000
3. **CORS not configured**: Check backend server.js has CORS middleware

### Issue 2: "API_BASE_URL is undefined"
**Symptoms**: Request goes to `/undefined/api/courses`

**Solutions**:
1. Check `.env.local` has `NEXT_PUBLIC_API_URL=http://localhost:5000/api`
2. Restart Next.js server (environment variables only load on start)
3. Hard refresh browser (Ctrl+Shift+R)

### Issue 3: CORS Error
**Symptoms**: Browser console shows "CORS policy blocked"

**Solutions**:
1. Verify backend CORS configuration includes `http://localhost:3000`
2. Check credentials are enabled in CORS
3. Ensure OPTIONS requests are handled

### Issue 4: 401 Unauthorized
**Symptoms**: API returns 401 for public routes

**Solutions**:
1. Check route doesn't have `protect` middleware for public endpoints
2. Verify backend routes: `router.get('/', getAllCourses)` (no protect)
3. Restart backend server to apply route changes

## Quick Start Commands

```bash
# Terminal 1: Start Backend
cd "C:\Users\adity\OneDrive\Desktop\ai ed platform\backend"
npm start

# Terminal 2: Start Frontend
cd "C:\Users\adity\OneDrive\Desktop\ai ed platform\v0-ai-learning-platform"
npm run dev
```

## Enhanced Logging

The API client now logs:
- ✅ API configuration on load
- 🌐 Every request with full URL
- 📥 Response status and data
- ❌ Detailed error information
- 🔍 Troubleshooting tips

Check browser console for detailed logs!

## Backend CORS Configuration

```javascript
app.use(cors({
  origin: ["http://localhost:3000", "http://localhost:3001", "*"],
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));
```

## Public Routes (No Auth Required)

```javascript
// In backend/routes/courseRoutes.js
router.get('/', getAllCourses);        // Browse all courses
router.get('/:id', getCourseById);     // View single course
```

## Protected Routes (Auth Required)

```javascript
router.get('/my-courses', protect, getMyCourses);
router.post('/', protect, createCourse);
router.put('/:id', protect, updateCourse);
// etc.
```
