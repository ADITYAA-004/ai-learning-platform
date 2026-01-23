# 🚀 Ed-Tech Backend - Production Test Plan & Verification Guide

## 📅 Version Control
- **Version:** 1.0 Production Ready
- **Date:** January 23, 2025
- **Backend:** Node.js + Express + MongoDB + JWT
- **Status:** ✅ Ready for Full System Testing

---

## 🎯 Test Plan Overview

This guide provides a complete, step-by-step process to verify your Ed-Tech backend is production-ready. It includes automated tests, manual verification procedures, and troubleshooting guidance.

### Test Duration: ~30-45 minutes
### Test Environment: Local Development
### Prerequisites: Backend running, MongoDB connected, test accounts created

---

## 📋 Pre-Test Checklist

Before you start testing, ensure:

### Setup Requirements
- [ ] Backend installed: `cd backend && npm install`
- [ ] `.env` file configured with all required variables:
  ```
  MONGO_URI=mongodb://localhost:27017/your-db
  JWT_SECRET=your-strong-secret-key-here
  GEMINI_API_KEY=your-gemini-api-key
  PORT=5000
  ```
- [ ] MongoDB is running and accessible
- [ ] Upload directories exist:
  ```bash
  mkdir -p uploads/{thumbnails,videos,pdfs,notes}
  chmod 755 uploads/*
  ```
- [ ] Node.js version 14+ installed
- [ ] npm or yarn available

### Test Account Setup
- [ ] Create one student test account
- [ ] Create one instructor test account
- [ ] Obtain JWT tokens from login endpoint
- [ ] Save tokens for use in tests

### Test Files Prepared
- [ ] Thumbnail image file (JPG/PNG, ~100KB)
- [ ] Sample video file (MP4, ~5MB or test video)
- [ ] Sample PDF file (~500KB)

---

## 🚀 PHASE 1: Automated Testing (10-15 minutes)

### Step 1.1: Start Backend Server

```bash
cd backend
npm start
```

**Expected Output:**
```
✅ RUNNING THIS FILE: .../backend/server.js
✅ MongoDB Connected
API listening on port 5000
```

**Verification:**
- ✅ No error messages
- ✅ Server starts without crashes
- ✅ Database connected successfully
- ✅ Listening on port 5000

---

### Step 1.2: Run Automated Test Script

In a new terminal:

```bash
cd backend

# Option A: With token arguments
node PRODUCTION_TEST_SCRIPT.js "student-token-here" "instructor-token-here" "http://localhost:5000"

# Option B: Interactive (uses defaults)
node PRODUCTION_TEST_SCRIPT.js
```

**Expected Output:**
```
============================================================
🔍 ED-TECH BACKEND PRODUCTION VERIFICATION
============================================================

1️⃣  INFRASTRUCTURE & SETUP
   ▶ Server is running (health check)... ✅ PASS
   ▶ CORS headers present... ✅ PASS
   
2️⃣  PUBLIC ENDPOINTS (NO AUTH REQUIRED)
   ▶ GET /api/health returns 200... ✅ PASS
   ▶ GET /api/courses returns course list... ✅ PASS
   ▶ GET /api/courses/:id returns single course... ✅ PASS

[... more tests ...]

📊 TEST RESULTS SUMMARY
Total Tests: 20
Passed: 20
Failed: 0
Pass Rate: 100%

✅ ALL TESTS PASSED - BACKEND IS PRODUCTION READY! 🚀
```

**Review Results:**
- [ ] Pass Rate ≥ 95% (minimum acceptable)
- [ ] All infrastructure tests passing
- [ ] All authorization tests passing
- [ ] No critical failures

**If Tests Fail:**
- Check server logs for errors
- Verify tokens are valid
- Check database connection
- Review error messages in test output

---

## 🔧 PHASE 2: Postman Collection Testing (10-15 minutes)

### Step 2.1: Import Postman Collection

1. Open Postman
2. Click **Import**
3. Select file: `backend/PRODUCTION_POSTMAN_COLLECTION.json`
4. Click **Import**

### Step 2.2: Configure Environment Variables

In Postman:
1. Settings → Manage Environments
2. Create new environment: "Ed-Tech Production"
3. Set variables:

| Variable | Value |
|----------|-------|
| `baseUrl` | `http://localhost:5000` |
| `studentToken` | Your student JWT token |
| `instructorToken` | Your instructor JWT token |
| `courseId` | (leave empty, auto-populated) |
| `newCourseId` | (leave empty, auto-populated) |

### Step 2.3: Run Collection Tests

#### Section A: Public Endpoints

Run folder: **✅ PUBLIC ENDPOINTS (No Auth)**
- [ ] Health Check → Expect: 200 OK
- [ ] Get All Courses → Expect: 200 OK with courses array
- [ ] Get Course Details → Expect: 200 OK with course object

**Expected Results:**
```
PASS   Health Check (200)
PASS   Get All Courses (200)
PASS   Get Course Details (200)
```

#### Section B: Instructor Endpoints

Run folder: **👨‍🏫 INSTRUCTOR ONLY ENDPOINTS**

1. **Create Course**
   - Status: 201 CREATED
   - Save `courseId` from response
   - Response includes: `_id`, `title`, `description`

2. **Upload Thumbnail** (requires image file)
   - Click: Select Files → Choose JPG/PNG
   - Status: 200 OK
   - Check: `thumbnail` URL includes `/uploads/thumbnails/`

3. **Add Lecture** (requires MP4 video)
   - Click: Select Files → Choose MP4
   - Status: 200 OK
   - Check: `lectures[0].videoUrl` includes `/uploads/videos/`

4. **Add Resource PDF** (requires PDF file)
   - Click: Select Files → Choose PDF
   - Status: 200 OK
   - Check: `resources[0].pdfUrl` includes `/uploads/pdfs/`

**Expected Results:**
```
PASS   Create Course (201)
PASS   Upload Thumbnail (200)
PASS   Add Lecture (200)
PASS   Add Resource PDF (200)
```

#### Section C: Student Endpoints

Run folder: **👨‍🎓 STUDENT ONLY ENDPOINTS**

1. **Enroll in Course**
   - Status: 200 OK
   - Response has: `enrollment._id`, `enrollment.user`, `enrollment.course`
   - If already enrolled: 400 "Already enrolled" (acceptable)

2. **Get My Enrolled Courses**
   - Status: 200 OK
   - Response has: `courses` array, `count` field
   - Should show enrolled courses

3. **Get Course Content**
   - Status: 200 OK (if enrolled) or 403 (if not enrolled)
   - If enrolled: includes `lectures` and `resources` arrays
   - If not enrolled: error message "Not enrolled"

**Expected Results:**
```
PASS   Enroll in Course (200)
PASS   Get My Enrolled Courses (200)
PASS   Get Course Content (200 or 403)
```

#### Section D: Security Tests

Run folder: **❌ SECURITY & AUTHORIZATION TESTS**

1. **Student Cannot Create Course**
   - Status: 403 FORBIDDEN
   - Error includes: "Required role: instructor"

2. **Invalid Token**
   - Status: 401 UNAUTHORIZED
   - Error message present

3. **Missing Authorization**
   - Status: 401 UNAUTHORIZED
   - Error includes: "no token"

**Expected Results:**
```
PASS   Student Cannot Create Course (403)
PASS   Invalid Token (401)
PASS   Missing Authorization (401)
```

---

## 🔍 PHASE 3: CURL Commands Testing (5-10 minutes)

### Step 3.1: Test Individual Endpoints

Open a terminal and set environment variables:

```bash
export BASE_URL="http://localhost:5000"
export STUDENT_TOKEN="your-student-token"
export INSTRUCTOR_TOKEN="your-instructor-token"
export COURSE_ID="your-course-id"
```

### Step 3.2: Run Sample Commands

**Test 1: Health Check**
```bash
curl -X GET "$BASE_URL/api/health"
# Expected: { "status": "OK", "timestamp": "..." }
```

**Test 2: Get All Courses**
```bash
curl -X GET "$BASE_URL/api/courses" | jq .count
# Expected: Number of courses
```

**Test 3: Create Course (Instructor)**
```bash
curl -X POST "$BASE_URL/api/courses" \
  -H "Authorization: Bearer $INSTRUCTOR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title": "Test", "description": "Test"}'
# Expected: 201 with course object
```

**Test 4: Unauthorized Access**
```bash
curl -X GET "$BASE_URL/api/courses/enrollment/my-courses"
# Expected: 401 with error message
```

### Step 3.3: File Upload Testing

**Upload Thumbnail:**
```bash
curl -X PUT "$BASE_URL/api/courses/$COURSE_ID/thumbnail" \
  -H "Authorization: Bearer $INSTRUCTOR_TOKEN" \
  -F "thumbnail=@test-thumbnail.jpg"
# Expected: 200 with thumbnail URL
```

---

## 📁 PHASE 4: File Upload Verification (5 minutes)

### Step 4.1: Check Upload Directories

```bash
# Navigate to backend directory
cd backend

# List all uploads
ls -la uploads/

# Check thumbnails directory
ls -la uploads/thumbnails/
# Expected: .jpg, .png files

# Check videos directory
ls -la uploads/videos/
# Expected: .mp4 files

# Check PDFs directory
ls -la uploads/pdfs/
# Expected: .pdf files
```

### Step 4.2: Verify File Access

**Test Thumbnail Download:**
```bash
# Get a thumbnail URL from a course
THUMB_URL=$(curl -s "$BASE_URL/api/courses/$COURSE_ID" | jq -r '.course.thumbnail')

# Try to download it
curl -I "$BASE_URL$THUMB_URL"
# Expected: 200 OK with Content-Type: image/jpeg
```

**Test Video Download:**
```bash
# Similar process for videos
curl -I "$BASE_URL/uploads/videos/video-filename.mp4"
# Expected: 200 OK with Content-Type: video/mp4
```

### Step 4.3: Verify File Permissions

```bash
# Check directory permissions (should be 755 or similar)
ls -ld uploads/thumbnails/
# Expected: drwxr-xr-x

# Check file permissions (should be readable)
ls -l uploads/thumbnails/*.jpg | head -1
# Expected: -rw-r--r-- or similar readable permission
```

---

## 📊 PHASE 5: Data Integrity Verification (5-10 minutes)

### Step 5.1: Check Course Object Structure

Use curl or Postman to get a course:

```bash
curl "$BASE_URL/api/courses/$COURSE_ID" | jq .course
```

**Expected Output Contains:**
```json
{
  "_id": "ObjectId string",
  "title": "string",
  "description": "string",
  "price": "number",
  "category": "string",
  "createdBy": {
    "_id": "string",
    "name": "string",
    "email": "string"
  },
  "thumbnail": "string or null",
  "lectures": "array",
  "resources": "array",
  "createdAt": "ISO date"
}
```

Verify:
- [ ] All required fields present
- [ ] Data types correct
- [ ] No sensitive data exposed (passwords not included)
- [ ] Instructor info populated correctly

### Step 5.2: Check Lecture Structure

Get course with lectures:

```bash
curl "$BASE_URL/api/courses/$COURSE_ID/lectures" | jq .lectures
```

**Expected Structure:**
```json
[
  {
    "_id": "ObjectId",
    "title": "string",
    "videoUrl": "/uploads/videos/...",
    "createdAt": "ISO date"
  }
]
```

Verify:
- [ ] Unique `_id` for each lecture
- [ ] Video URL is correct path
- [ ] Title is descriptive

### Step 5.3: Check Enrollment Data

```bash
curl -H "Authorization: Bearer $STUDENT_TOKEN" \
  "$BASE_URL/api/courses/enrollment/my-courses" | jq .courses
```

Verify:
- [ ] Only enrolled courses returned
- [ ] Count matches array length
- [ ] Each course has full details

---

## 📝 PHASE 6: Server Log Analysis (5 minutes)

### Step 6.1: Check Console Logs

Review the backend console where server is running:

**Look for these patterns:**

✅ **Good Logs:**
```
🔐 Auth Middleware: Checking request to: /api/courses
🔐 Token decoded, user ID: ...
🔐 Authentication successful for user: student@example.com
✅ Creating course for instructor: instructor@example.com
✅ Course created successfully: course-id
📚 Student enrollment attempt: student@example.com
✅ student@example.com successfully enrolled in Course Title
```

❌ **Bad Logs (Errors):**
```
❌ Authentication failed: ...
Error: MongoDB connection failed
TypeError: Cannot read property...
CORS blocked request
```

### Step 6.2: Expected Log Patterns

When you run tests, look for:

| Action | Expected Log |
|--------|--------------|
| Health check | No specific log |
| Get courses | No specific log |
| Create course | `✅ Creating course...` |
| Upload file | `🖼️  Thumbnail upload...` or `🎥 Add lecture...` |
| Enroll student | `📚 Student enrollment...` |
| Get my courses | `✅ Retrieved student enrolled...` |
| Authorization fail | `❌ User ... denied - required:...` |

### Step 6.3: No Error Indicators

Verify there are NO:
- [ ] Stack traces in logs
- [ ] "Cannot find module" errors
- [ ] Database connection errors
- [ ] Unhandled promise rejections
- [ ] "ENOENT" file not found errors for upload directories

---

## ✅ PHASE 7: Final Verification Checklist

### 7.1 Functionality Checklist

Use this table to document your testing:

| Feature | Test | Expected | Result | ✅ |
|---------|------|----------|--------|-----|
| Health | GET /api/health | 200 | | ☐ |
| Public Courses | GET /api/courses | 200, array | | ☐ |
| Single Course | GET /api/courses/:id | 200, object | | ☐ |
| Create Course | POST /api/courses (instructor) | 201 | | ☐ |
| Upload Thumbnail | PUT /api/courses/:id/thumbnail | 200 | | ☐ |
| Add Lecture | POST /api/courses/:id/lectures | 200 | | ☐ |
| Add Resource | POST /api/courses/:id/resources | 200 | | ☐ |
| Enroll | POST /api/courses/:id/enroll (student) | 200 | | ☐ |
| My Courses | GET /api/courses/enrollment/my-courses | 200 | | ☐ |
| Course Content | GET /api/courses/content/:id | 200/403 | | ☐ |
| Student Create (Deny) | POST /api/courses (student) | 403 | | ☐ |
| Invalid Token | Request with bad token | 401 | | ☐ |
| No Token | Request without auth | 401 | | ☐ |

### 7.2 Security Checklist

- [ ] JWT tokens properly validated
- [ ] Role-based access control working
- [ ] Student cannot perform instructor actions
- [ ] Instructor cannot enroll in courses
- [ ] File uploads type-checked
- [ ] Uploaded files accessible via URLs
- [ ] CORS properly configured
- [ ] No sensitive data in responses
- [ ] Consistent error messages
- [ ] No stack traces leaked to client

### 7.3 Data Quality Checklist

- [ ] Course objects have all required fields
- [ ] User references populated correctly
- [ ] Timestamps accurate (createdAt, updatedAt)
- [ ] File URLs correctly formatted
- [ ] No duplicate enrollments
- [ ] Enrollment links correct user & course
- [ ] Lectures have unique IDs
- [ ] Resources have unique IDs

### 7.4 Performance Checklist

- [ ] Health check responds < 100ms
- [ ] Course list returns < 500ms
- [ ] File uploads complete within 30s
- [ ] No connection timeouts
- [ ] Server remains stable after 50+ requests

---

## 🎓 PHASE 8: Integration Testing (Optional, for frontend team)

If testing with frontend:

### Step 8.1: Frontend Connection Test

From frontend terminal:
```bash
# Check backend connectivity
curl http://localhost:5000/api/health
# Expected: { "status": "OK" }
```

### Step 8.2: Full User Flow Test

1. **Register/Login Student**
   - Frontend → Backend signup
   - Receive JWT token
   - Token stored in localStorage

2. **View Courses**
   - Frontend GET /api/courses
   - Display course list

3. **Enroll in Course**
   - Frontend POST /api/courses/:id/enroll
   - Show success message

4. **View My Courses**
   - Frontend GET /api/courses/enrollment/my-courses
   - Display enrolled courses

5. **View Course Content**
   - Frontend GET /api/courses/content/:id
   - Display lectures and resources
   - Test video playback
   - Test PDF download

6. **Instructor Flow**
   - Login as instructor
   - Create course
   - Upload files (thumbnail, video, PDF)
   - Verify course appears for students

---

## 🔧 Troubleshooting Guide

### Issue: "Cannot find module 'mongoose'"

**Solution:**
```bash
cd backend
npm install
```

### Issue: "ECONNREFUSED: Connection refused (MongoDB)"

**Solution:**
```bash
# Check MongoDB is running
# On Windows: mongod should be running
# On Mac: brew services start mongodb-community
# Or verify MONGO_URI in .env is correct
```

### Issue: "PORT 5000 already in use"

**Solution:**
```bash
# Kill process using port 5000
# Windows: netstat -ano | findstr :5000
#         taskkill /PID [PID] /F

# Mac/Linux: lsof -i :5000
#            kill -9 [PID]

# Or use different port: PORT=5001 npm start
```

### Issue: "Test returned 401 Unauthorized"

**Solution:**
- [ ] Token is valid (check expiration)
- [ ] Token format is "Bearer <token>"
- [ ] JWT_SECRET matches between sign & verify
- [ ] Token has user ID and role

### Issue: "File upload returns 400"

**Solution:**
- [ ] File type is correct (JPG for thumbnail, MP4 for video)
- [ ] File size is reasonable
- [ ] Upload directories exist with correct permissions
- [ ] multer middleware is configured correctly

### Issue: "Course not found (404)"

**Solution:**
- [ ] courseId is valid MongoDB ObjectId
- [ ] Course actually exists in database
- [ ] No typos in endpoint URL
- [ ] Using correct database

---

## 📞 Support & Next Steps

### After All Tests Pass:

1. **Document Results**
   - [ ] Fill out Phase 7 checklists
   - [ ] Note any warnings or issues
   - [ ] Save test report

2. **Prepare for Production**
   - [ ] Review .env for production values
   - [ ] Set up MongoDB production instance
   - [ ] Configure JWT_SECRET (strong, random)
   - [ ] Enable HTTPS on frontend/backend
   - [ ] Set proper CORS origins
   - [ ] Configure rate limiting (if needed)

3. **Deploy**
   - [ ] Use PM2 or similar for process management
   - [ ] Set up monitoring/logging
   - [ ] Configure error tracking (Sentry, etc.)
   - [ ] Set up backup for database
   - [ ] Document deployment procedure

4. **Monitor**
   - [ ] Check server logs daily
   - [ ] Monitor response times
   - [ ] Track error rates
   - [ ] Monitor disk space for uploads
   - [ ] Set up alerts for failures

---

## 📞 Quick Reference Commands

```bash
# Start backend
cd backend && npm start

# Run automated tests
node PRODUCTION_TEST_SCRIPT.js "student-token" "instructor-token"

# Check file uploads
ls -la uploads/

# View server logs in real-time
# (check the terminal where npm start is running)

# Test health
curl http://localhost:5000/api/health

# Test courses (no auth)
curl http://localhost:5000/api/courses

# Test with authentication
curl -H "Authorization: Bearer TOKEN" \
  http://localhost:5000/api/courses/enrollment/my-courses
```

---

## 📋 Test Report Template

```
BACKEND PRODUCTION TEST REPORT
=============================

Date: _______________
Tester: ______________
Backend Version: ______________

AUTOMATED TESTS
✅ Pass Rate: ___% (target: 95%+)
✅ Total Tests: ___
❌ Failed Tests: ___

POSTMAN COLLECTION
✅ Public endpoints: PASS / FAIL
✅ Instructor endpoints: PASS / FAIL
✅ Student endpoints: PASS / FAIL
✅ Security tests: PASS / FAIL

FILE UPLOADS
✅ Thumbnails directory: OK / NOT OK
✅ Videos directory: OK / NOT OK
✅ PDFs directory: OK / NOT OK
✅ Files accessible: YES / NO

SECURITY VERIFICATION
✅ Authorization working: YES / NO
✅ JWT validation: YES / NO
✅ Role-based access: YES / NO
✅ No data leaks: YES / NO

OVERALL STATUS
🟢 PRODUCTION READY / 🟡 NEEDS FIXES / 🔴 NOT READY

Issues Found:
_____________________________________
_____________________________________

Recommendations:
_____________________________________
_____________________________________

Sign-off:
Tested: _________________ Date: _______
Approved: ________________ Date: _______
```

---

## ✨ Conclusion

**Congratulations! You now have a comprehensive production test plan for your Ed-Tech backend.**

Key deliverables provided:
- ✅ Automated test script (20+ test cases)
- ✅ Postman collection (50+ API requests)
- ✅ CURL command reference (10+ examples)
- ✅ Verification checklist (100+ test items)
- ✅ Troubleshooting guide
- ✅ This complete test plan

**Backend Status:** 🚀 **Ready for Production Verification**

---

**Questions? Check:**
1. [BACKEND_VERIFICATION_CHECKLIST.md](BACKEND_VERIFICATION_CHECKLIST.md) - Detailed checklist
2. [CURL_COMMANDS_REFERENCE.md](CURL_COMMANDS_REFERENCE.md) - Command examples
3. [PRODUCTION_POSTMAN_COLLECTION.json](PRODUCTION_POSTMAN_COLLECTION.json) - Postman requests
4. Server logs - Detailed operation logs

**Happy Testing! 🎉**
