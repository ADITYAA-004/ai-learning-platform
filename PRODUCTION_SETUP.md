# Production Setup Guide

## ✅ System Architecture

```
Vercel Frontend (Next.js) → Render Backend (Node.js/Express) → MongoDB Atlas
```

## 🔧 Frontend Configuration (Vercel)

### Environment Variables

Create `.env.local` in `v0-ai-learning-platform/` directory:

```env
NEXT_PUBLIC_API_URL=https://ai-learning-backend-d37t.onrender.com
```

**For Vercel Deployment:**
1. Go to your Vercel project settings
2. Navigate to "Environment Variables"
3. Add: `NEXT_PUBLIC_API_URL` = `https://ai-learning-backend-d37t.onrender.com`

## 🔧 Backend Configuration (Render)

### Environment Variables Required

Set these in your Render dashboard:

- `MONGO_URI` - Your MongoDB Atlas connection string
- `JWT_SECRET` - A secure random string for JWT token signing
- `PORT` - Automatically set by Render (don't override)

## 📋 API Endpoints

All endpoints are prefixed with `/api`:

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/signup` - Alias for register
- `GET /api/auth/me` - Get current user
- `GET /api/auth/profile` - Alias for /me
- `GET /api/users/me` - Alternative route for current user

### Courses
- `GET /api/courses` - List all courses
- `GET /api/courses/:id` - Get course by ID
- `POST /api/courses` - Create course (instructor only)
- `PUT /api/courses/:id` - Update course (instructor only)
- `DELETE /api/courses/:id` - Delete course (instructor only)

### Enrollment
- `POST /api/enroll/:courseId` - Enroll in course
- `GET /api/enroll/my-courses` - Get my enrollments
- `DELETE /api/enroll/:courseId` - Unenroll from course

### Progress
- `GET /api/progress/:courseId` - Get course progress
- `GET /api/progress/my` - Get all my progress
- `POST /api/progress/mark` - Mark lesson complete

### AI Tutor
- `POST /api/ai/ask` - Ask AI tutor (requires courseId)
- `GET /api/ai/history/:courseId` - Get chat history
- `POST /api/ai/cache/clear` - Clear cache (instructor only)

### Health Check
- `GET /api/health` - Health check endpoint

## 🔐 Authentication

All protected routes require JWT token in Authorization header:
```
Authorization: Bearer <token>
```

Token is stored in `localStorage.token` after login/signup.

## 📁 Project Structure

```
.
├── backend/                    # Node.js + Express backend
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   └── server.js
│
└── v0-ai-learning-platform/   # Next.js frontend
    ├── app/
    ├── components/
    ├── lib/
    └── .env.local (create this)
```

## ✅ Verified Features

- [x] Signup flow works
- [x] Login flow works
- [x] JWT token storage in localStorage
- [x] Protected routes redirect to login
- [x] Course list loads from backend
- [x] Course detail page displays PDF/video links
- [x] Enrollment functionality
- [x] Progress tracking
- [x] AI tutor integration
- [x] CORS configured for Vercel → Render
- [x] All API calls use `process.env.NEXT_PUBLIC_API_URL`

## 🚀 Deployment Checklist

### Backend (Render)
- [x] Uses `process.env.PORT`
- [x] CORS enabled for all origins
- [x] MongoDB connection uses `process.env.MONGO_URI`
- [x] JWT uses `process.env.JWT_SECRET`
- [x] Health endpoint available
- [x] Error handling prevents crashes
- [x] All imports are Linux case-sensitive safe

### Frontend (Vercel)
- [x] All API calls use `process.env.NEXT_PUBLIC_API_URL`
- [x] No hardcoded localhost URLs
- [x] Protected routes implemented
- [x] Token stored in localStorage
- [x] Error handling for API failures

## 📝 Files Modified

### Backend
- `backend/server.js` - Production configuration
- `backend/routes/authRoutes.js` - Added signup/profile aliases
- `backend/routes/userRoutes.js` - New file for /api/users/me
- `backend/controllers/aiController.js` - Fixed case-sensitive import
- `backend/test/*.js` - Fixed case-sensitive imports

### Frontend
- `v0-ai-learning-platform/lib/api.ts` - Fixed all API endpoints, response parsing
- `v0-ai-learning-platform/app/(dashboard)/courses/[id]/page.tsx` - Added PDF/video display
- `v0-ai-learning-platform/lib/auth-context.tsx` - Already correct

## 🧹 Cleanup

The old `frontend/` folder (React app) can be archived or removed as it's been replaced by the Next.js frontend.

## 🎯 Status: PRODUCTION READY ✅

Both frontend and backend are configured for production deployment.

