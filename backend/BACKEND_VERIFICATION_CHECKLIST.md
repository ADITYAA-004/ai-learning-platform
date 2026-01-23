# 🎯 Ed-Tech Backend - Production Verification Checklist

## 📋 Pre-Verification Requirements

- [ ] Node.js and npm installed
- [ ] MongoDB running locally or connection string configured in `.env`
- [ ] `.env` file configured with:
  - `MONGO_URI=mongodb://...`
  - `JWT_SECRET=your-secret-key`
  - `GEMINI_API_KEY=your-gemini-key`
  - `PORT=5000` (optional)
- [ ] Backend dependencies installed: `npm install`
- [ ] Upload directories exist:
  - `backend/uploads/thumbnails/`
  - `backend/uploads/videos/`
  - `backend/uploads/pdfs/`
- [ ] Test user accounts created (one student, one instructor)
- [ ] Valid JWT tokens obtained from auth endpoints

---

## ✅ SECTION 1: Infrastructure & Setup

### 1.1 Server Startup
- [ ] Backend starts without errors: `npm start`
- [ ] Server listens on port 5000
- [ ] No environment variable errors
- [ ] MongoDB connection successful (check logs for "✅ MongoDB Connected")
- [ ] CORS enabled for frontend origin

**Check:** Look for these logs:
```
✅ RUNNING THIS FILE: .../server.js
✅ MongoDB Connected
API listening on port 5000
```

### 1.2 Basic Connectivity
- [ ] Health endpoint responds: `GET /api/health` → Status 200
- [ ] Response contains: `{ "status": "OK", "timestamp": "..." }`
- [ ] Server responds to requests without timeout

**Command:**
```bash
curl -X GET http://localhost:5000/api/health
```

### 1.3 CORS Configuration
- [ ] Requests from `http://localhost:3000` accepted
- [ ] Requests from `http://localhost:3001` accepted
- [ ] Preflight OPTIONS requests handled
- [ ] No "CORS blocked" warnings for valid origins

**Test:** 
```bash
curl -X OPTIONS http://localhost:5000/api/courses \
  -H "Origin: http://localhost:3000" \
  -H "Access-Control-Request-Method: POST"
```

---

## ✅ SECTION 2: Public Endpoints (No Auth)

### 2.1 Get All Courses
**Endpoint:** `GET /api/courses`

- [ ] **Status Code:** 200 OK
- [ ] **Response Shape:**
  ```json
  {
    "success": true,
    "count": <number>,
    "courses": [
      {
        "_id": "ObjectId",
        "title": "string",
        "description": "string",
        "price": number,
        "category": "string",
        "createdBy": {
          "_id": "ObjectId",
          "name": "string",
          "email": "string"
        },
        "thumbnail": "string or null",
        "lectures": "array",
        "resources": "array",
        "createdAt": "ISO date"
      }
    ]
  }
  ```
- [ ] **Data Validation:**
  - [ ] `courses` is an array
  - [ ] `count` matches array length
  - [ ] Each course has required fields
  - [ ] No sensitive data exposed (passwords not included)
  - [ ] Course owner populated correctly
- [ ] **Edge Cases:**
  - [ ] Returns empty array `[]` when no courses exist
  - [ ] Returns existing courses when they exist
  - [ ] Handles pagination (if implemented)

---

### 2.2 Get Single Course
**Endpoint:** `GET /api/courses/:courseId`

- [ ] **Status Code:** 200 OK (if exists) or 404 NOT FOUND
- [ ] **Response for Valid Course:**
  ```json
  {
    "success": true,
    "course": { /* course object */ }
  }
  ```
- [ ] **Response for Invalid Course:**
  ```json
  {
    "success": false,
    "message": "Course not found"
  }
  ```
- [ ] **Validation:**
  - [ ] Valid courseId returns the course
  - [ ] Invalid ObjectId returns 404
  - [ ] Non-existent courseId returns 404
  - [ ] Course object has all expected fields

---

## ✅ SECTION 3: Authentication & JWT

### 3.1 JWT Token Structure
- [ ] Token can be decoded with JWT_SECRET
- [ ] Token contains fields: `id`, `role`, `email`
- [ ] Token has expiration (if implemented)
- [ ] Student tokens have `role: "student"`
- [ ] Instructor tokens have `role: "instructor"`

**Decode Token:**
```bash
# Using jq and base64
echo $TOKEN | cut -d. -f2 | base64 -d | jq .
```

### 3.2 Authorization Middleware
- [ ] Missing token returns 401 with message "Not authorized - no user found"
- [ ] Invalid token returns 401 with message "Not authorized, token failed"
- [ ] Valid token allows request to proceed
- [ ] User object attached to req.user
- [ ] req.user contains: id, email, role, name

**Logs Check:** When authenticated requests are made, look for:
```
🔐 Auth Middleware: Checking request to: /api/courses/enrollment/my-courses
🔐 Token extracted successfully
🔐 Token decoded, user ID: ...
🔐 Authentication successful for user: user@example.com
```

---

## ✅ SECTION 4: Instructor Endpoints (POST/PUT/DELETE)

### 4.1 Create Course (Instructor Only)
**Endpoint:** `POST /api/courses`
**Auth:** Required (instructor)

- [ ] **Status Code:** 201 CREATED
- [ ] **Request Body:** `{ "title", "description", "price", "category" }`
- [ ] **Response:**
  ```json
  {
    "success": true,
    "message": "Course created successfully",
    "course": {
      "_id": "new-course-id",
      "title": "...",
      "createdBy": "instructor-id",
      "lectures": [],
      "resources": [],
      "thumbnail": null
    }
  }
  ```
- [ ] **Validation:**
  - [ ] Missing title returns 400 with validation error
  - [ ] Missing description returns 400 with validation error
  - [ ] Course created with correct instructor ID
  - [ ] Course timestamps set correctly
  - [ ] Returned course has auto-generated `_id`

### 4.2 Student Cannot Create Course
**Authorization Test**

- [ ] **Status Code:** 403 FORBIDDEN
- [ ] **Response:**
  ```json
  {
    "success": false,
    "message": "Access denied. Required role: instructor, your role: student",
    "code": "AUTH_INSUFFICIENT_ROLE",
    "required": "instructor",
    "actual": "student"
  }
  ```
- [ ] **Logs Show:**
  ```
  ❌ [...POST /api/courses] User "student@example.com" (role: student) denied - required: instructor
  ```

---

### 4.3 Upload Thumbnail
**Endpoint:** `PUT /api/courses/:courseId/thumbnail`
**Auth:** Required (instructor only)
**Content-Type:** multipart/form-data

- [ ] **Status Code:** 200 OK
- [ ] **File Handling:**
  - [ ] Only image files accepted (jpg, png, etc.)
  - [ ] Non-image files rejected with 400
  - [ ] File saved to `/uploads/thumbnails/`
  - [ ] File named: `thumbnail-{timestamp}-{random}.{ext}`
  - [ ] Response contains thumbnail URL
- [ ] **Response:**
  ```json
  {
    "success": true,
    "message": "Thumbnail updated",
    "course": {
      "_id": "course-id",
      "thumbnail": "/uploads/thumbnails/thumbnail-1234567890-123456.jpg"
    }
  }
  ```
- [ ] **Authorization:**
  - [ ] Only course owner can upload thumbnail
  - [ ] Other instructors get 403 error
  - [ ] Students get 403 error
- [ ] **File Verification:**
  - [ ] File exists at `/uploads/thumbnails/thumbnail-*.jpg`
  - [ ] File permissions allow reading
  - [ ] File can be accessed via `/uploads/thumbnails/...` URL

---

### 4.4 Add Lecture (Video Upload)
**Endpoint:** `POST /api/courses/:courseId/lectures`
**Auth:** Required (instructor only)
**Content-Type:** multipart/form-data

- [ ] **Request Fields:**
  - [ ] `title` (string, required)
  - [ ] `video` (file, required, must be .mp4)
- [ ] **Status Code:** 200 OK
- [ ] **Response:**
  ```json
  {
    "success": true,
    "message": "Lecture added",
    "course": {
      "_id": "course-id",
      "lectures": [
        {
          "_id": "lecture-id",
          "title": "Chapter 1",
          "videoUrl": "/uploads/videos/video-1234567890.mp4",
          "createdAt": "2025-01-23T..."
        }
      ]
    }
  }
  ```
- [ ] **Validation:**
  - [ ] Missing title returns 400
  - [ ] Missing video returns 400 with "No video file uploaded"
  - [ ] Non-video file rejected
  - [ ] Lecture added to course's lectures array
  - [ ] Lecture has unique ID
  - [ ] Video file saved correctly
- [ ] **File Verification:**
  - [ ] Video file exists at `/uploads/videos/video-*.mp4`
  - [ ] File size reasonable (bytes > 100)
  - [ ] File can be served via `/uploads/videos/...`

---

### 4.5 Add Resource (PDF Upload)
**Endpoint:** `POST /api/courses/:courseId/resources`
**Auth:** Required (instructor only)
**Content-Type:** multipart/form-data

- [ ] **Request Fields:**
  - [ ] `title` (optional, string)
  - [ ] `pdf` (file, required, must be .pdf)
- [ ] **Status Code:** 200 OK
- [ ] **Response:**
  ```json
  {
    "success": true,
    "message": "Resource added",
    "course": {
      "_id": "course-id",
      "resources": [
        {
          "_id": "resource-id",
          "title": "Study Guide",
          "pdfUrl": "/uploads/pdfs/pdf-1234567890.pdf",
          "uploadedAt": "2025-01-23T..."
        }
      ]
    }
  }
  ```
- [ ] **Validation:**
  - [ ] Missing pdf returns 400
  - [ ] Non-PDF file rejected
  - [ ] Title defaults to filename if not provided
  - [ ] Resource added to course's resources array
  - [ ] Resource has unique ID
- [ ] **File Verification:**
  - [ ] PDF file exists at `/uploads/pdfs/pdf-*.pdf`
  - [ ] File can be accessed via URL
  - [ ] PDF is readable/valid

---

## ✅ SECTION 5: Student Endpoints

### 5.1 Enroll in Course
**Endpoint:** `POST /api/courses/:courseId/enroll`
**Auth:** Required (student only)

- [ ] **Status Code:** 200 OK
- [ ] **Response:**
  ```json
  {
    "success": true,
    "message": "Enrolled successfully",
    "enrollment": {
      "_id": "enrollment-id",
      "user": "student-id",
      "course": "course-id",
      "enrolledAt": "2025-01-23T..."
    }
  }
  ```
- [ ] **Validation:**
  - [ ] Student can enroll in course
  - [ ] Enrollment record created in database
  - [ ] Student ID and Course ID correctly stored
- [ ] **Duplicate Prevention:**
  - [ ] Second enrollment attempt returns 400
  - [ ] Error message: "Already enrolled in this course"
  - [ ] No duplicate enrollment records created
- [ ] **Authorization:**
  - [ ] Instructors cannot enroll (403 error)
  - [ ] Unauthenticated users cannot enroll (401 error)
- [ ] **Edge Cases:**
  - [ ] Enrolling in non-existent course returns 404
  - [ ] Logs show enrollment attempt and success

**Logs Check:**
```
📚 Student enrollment attempt: student@example.com (...) -> Course ...
✅ student@example.com successfully enrolled in Course Title
```

---

### 5.2 Get My Enrolled Courses
**Endpoint:** `GET /api/courses/enrollment/my-courses`
**Auth:** Required (student)

- [ ] **Status Code:** 200 OK
- [ ] **Response:**
  ```json
  {
    "success": true,
    "count": 3,
    "courses": [
      { /* course objects */ }
    ]
  }
  ```
- [ ] **Validation:**
  - [ ] Only returns courses student is enrolled in
  - [ ] Count matches array length
  - [ ] Each course has full details
  - [ ] Courses populated with instructor info
- [ ] **Edge Cases:**
  - [ ] Returns empty array if not enrolled in any courses
  - [ ] Returns only enrolled courses (not all courses)

---

### 5.3 Get Course Content (Enrollment Check)
**Endpoint:** `GET /api/courses/content/:courseId`
**Auth:** Required (student)
**Note:** Only returns content if student is enrolled

- [ ] **If Enrolled - Status Code:** 200 OK
  ```json
  {
    "success": true,
    "course": {
      "_id": "course-id",
      "title": "...",
      "lectures": [ /* full lecture objects */ ],
      "resources": [ /* full resource objects */ ]
    }
  }
  ```
- [ ] **If NOT Enrolled - Status Code:** 403 FORBIDDEN
  ```json
  {
    "success": false,
    "message": "Not enrolled in this course",
    "code": "NOT_ENROLLED"
  }
  ```
- [ ] **Validation:**
  - [ ] Enrolled student gets 200 with content
  - [ ] Non-enrolled student gets 403
  - [ ] Content includes all lectures with videoUrl
  - [ ] Content includes all resources with pdfUrl
  - [ ] Sensitive data not exposed

---

## ✅ SECTION 6: Authorization & Security

### 6.1 Role-Based Access Control (RBAC)

| Endpoint | Student | Instructor | Result |
|----------|---------|-----------|--------|
| `GET /api/health` | ✅ | ✅ | Public, no auth |
| `GET /api/courses` | ✅ | ✅ | Public, no auth |
| `POST /api/courses` | ❌ 403 | ✅ | Instructor only |
| `PUT /api/courses/:id/thumbnail` | ❌ 403 | ✅ | Instructor only |
| `POST /api/courses/:id/lectures` | ❌ 403 | ✅ | Instructor only |
| `POST /api/courses/:id/resources` | ❌ 403 | ✅ | Instructor only |
| `POST /api/courses/:id/enroll` | ✅ | ❌ 403 | Student only |
| `GET /api/courses/enrollment/my-courses` | ✅ | ? | Student endpoint |
| `GET /api/courses/content/:id` | ✅ (if enrolled) | ? | Student endpoint |

**Verification:**
- [ ] Student token on `/api/courses` (POST) returns 403
- [ ] Student token on `/api/courses/:id/thumbnail` returns 403
- [ ] Instructor token on `/api/courses/:id/enroll` returns 403
- [ ] Error messages clearly indicate missing role

### 6.2 Token Validation

- [ ] **Missing Token:** Request without `Authorization` header → 401
  ```json
  {
    "success": false,
    "message": "Not authorized - no user found",
    "code": "AUTH_NO_USER"
  }
  ```

- [ ] **Invalid Token:** Malformed JWT → 401
  ```json
  {
    "success": false,
    "message": "Not authorized, token failed",
    "code": "AUTH_ERROR"
  }
  ```

- [ ] **Expired Token:** Old JWT (if expiration enabled) → 401

- [ ] **Token Format:** Must be `Bearer <token>`
  - [ ] `Authorization: Bearer abc123...` ✅ Works
  - [ ] `Authorization: abc123...` ❌ Rejected
  - [ ] `Bearer: abc123...` ❌ Rejected

### 6.3 Course Ownership Verification

- [ ] Instructor A creates Course X
- [ ] Instructor B cannot upload thumbnail to Course X (403)
- [ ] Instructor B cannot add lecture to Course X (403)
- [ ] Instructor B cannot add resource to Course X (403)
- [ ] Student cannot modify any course (403)
- [ ] Error message clearly indicates "Not authorized"

**Test:**
```bash
# Create with instructor token 1
# Try to modify with instructor token 2
# Expect 403: "Not authorized to update this course"
```

---

## ✅ SECTION 7: File Upload & Serving

### 7.1 Upload Directory Structure
```
backend/
├── uploads/
│   ├── thumbnails/     [images: jpg, png]
│   ├── videos/         [videos: mp4]
│   ├── pdfs/          [documents: pdf]
│   └── notes/         [optional]
```

- [ ] All directories exist and are writable
- [ ] `chmod 755` permissions set
- [ ] No file permission errors in logs

### 7.2 File Type Validation

| Type | Extension | Accepted | Rejected |
|------|-----------|----------|----------|
| Thumbnail | jpg, png, gif | ✅ | txt, pdf, mp4 |
| Video | mp4, avi, mov | ✅ | jpg, pdf, txt |
| PDF | pdf | ✅ | jpg, mp4, txt |

**Tests:**
- [ ] Uploading .jpg as thumbnail → 200 OK
- [ ] Uploading .txt as thumbnail → 400 Error
- [ ] Uploading .mp4 as video → 200 OK
- [ ] Uploading .jpg as video → 400 Error
- [ ] Uploading .pdf as resource → 200 OK
- [ ] Uploading .mp4 as resource → 400 Error

### 7.3 File Serving

- [ ] Uploaded files accessible via `/uploads/...` URLs
- [ ] Files served with correct `Content-Type` headers
  - [ ] Images: `image/jpeg` or `image/png`
  - [ ] Videos: `video/mp4`
  - [ ] PDFs: `application/pdf`
- [ ] CORS allows frontend to load files
- [ ] Large files don't timeout
- [ ] File URLs in responses are correct paths

**Test:**
```bash
# Get a course with thumbnail
THUMB_URL=$(curl .../api/courses/ID | jq -r '.course.thumbnail')
curl -I $BASE_URL$THUMB_URL
# Expect: 200 OK, Content-Type: image/jpeg
```

### 7.4 File Size Limits

- [ ] Small files upload successfully
- [ ] Large files rejected if exceeding limit (if implemented)
- [ ] Error message indicates size issue
- [ ] Server doesn't crash on large uploads

---

## ✅ SECTION 8: Error Handling & Logging

### 8.1 Consistent Error Response Format

All errors should follow:
```json
{
  "success": false,
  "message": "Human-readable error message",
  "code": "ERROR_CODE"
}
```

- [ ] 400 errors have error code
- [ ] 401 errors have error code
- [ ] 403 errors have error code
- [ ] 404 errors have error code
- [ ] 500 errors handled gracefully (no stack traces to client)

### 8.2 Logging Output

Check logs for proper debugging info:

**Authorization Logs:**
```
🔒 Authorization Check:
   Route: POST /api/courses
   Required Role: instructor
   User Email: student@example.com
   User Role: student
❌ [...POST /api/courses] User "student@example.com" (role: student) denied
```

**Course Creation Logs:**
```
✅ Creating course for instructor: instructor@example.com (ID: ...)
✅ Course created successfully: course-id
```

**Enrollment Logs:**
```
📚 Student enrollment attempt: student@example.com (...) -> Course ...
✅ student@example.com successfully enrolled in Course Title
```

**File Upload Logs:**
```
🖼️  Thumbnail upload: instructor@example.com -> Course course-id
✅ Thumbnail updated: /uploads/thumbnails/thumbnail-...jpg

🎥 Add lecture: instructor@example.com -> Course course-id, Title: Chapter 1
✅ Lecture added: Chapter 1 (video-1234567890.mp4)

📄 Add resource: instructor@example.com -> Course course-id, Title: Study Guide
✅ Resource added: Study Guide (pdf-1234567890.pdf)
```

### 8.3 Error Scenarios

- [ ] **Network Error:** Server handles disconnects gracefully
- [ ] **Database Error:** 500 response with generic message (no details to client)
- [ ] **File System Error:** 500 response, logged for debugging
- [ ] **Validation Error:** 400 response with specific field error
- [ ] **Missing Resource:** 404 response with clear message

---

## ✅ SECTION 9: Response Data Validation

### 9.1 Course Object Shape
```javascript
{
  _id: ObjectId,                    // ✅ Present
  title: String,                    // ✅ Present, not empty
  description: String,              // ✅ Present, not empty
  price: Number,                    // ✅ Default 0
  category: String,                 // ✅ Default "Other"
  createdBy: ObjectId || Object,   // ✅ Populated with instructor
  thumbnail: String || null,        // ✅ File path or null
  lectures: Array,                  // ✅ Empty array initially
  resources: Array,                 // ✅ Empty array initially
  createdAt: Date,                  // ✅ Auto-set
  updatedAt: Date                   // ✅ Auto-set (if schema has)
}
```

### 9.2 Lecture Object Shape
```javascript
{
  _id: ObjectId,           // ✅ Unique ID
  title: String,           // ✅ Required
  videoUrl: String,        // ✅ /uploads/videos/...
  createdAt: Date          // ✅ Timestamp
}
```

### 9.3 Resource Object Shape
```javascript
{
  _id: ObjectId,           // ✅ Unique ID
  title: String,           // ✅ Required
  pdfUrl: String,          // ✅ /uploads/pdfs/...
  uploadedAt: Date         // ✅ Timestamp
}
```

### 9.4 Enrollment Object Shape
```javascript
{
  _id: ObjectId,           // ✅ Unique ID
  user: ObjectId,          // ✅ Student ID
  course: ObjectId,        // ✅ Course ID
  enrolledAt: Date         // ✅ Timestamp
}
```

---

## ✅ SECTION 10: Database & Persistence

### 10.1 MongoDB Operations

- [ ] **Courses Created:** Records persist after server restart
- [ ] **Enrollments Saved:** Enrollment data persists
- [ ] **Files Linked:** File URLs correctly stored with course/lecture/resource
- [ ] **Relationships:** Instructor linked to courses
- [ ] **Timestamps:** createdAt/updatedAt fields accurate

### 10.2 Data Integrity

- [ ] **No Orphaned Records:** Deleted courses don't leave orphaned enrollments
- [ ] **Unique Constraints:** Duplicate enrollments prevented
- [ ] **Referential Integrity:** Course must exist before enrollment
- [ ] **Data Consistency:** Read data matches written data

---

## 🚀 SECTION 11: Production Readiness

### 11.1 Performance

- [ ] **Health Check:** Response time < 100ms
- [ ] **Get Courses:** Response time < 500ms (small dataset)
- [ ] **File Upload:** Completes within 30s (typical file size)
- [ ] **Concurrent Requests:** Server handles 10+ simultaneous requests
- [ ] **Memory:** No memory leaks after 100+ requests

### 11.2 Stability

- [ ] **Crash Recovery:** Server restarts cleanly after error
- [ ] **Database Reconnect:** Handles temporary MongoDB disconnect
- [ ] **File System Errors:** Graceful handling if upload dir missing
- [ ] **Invalid Input:** No unhandled exceptions

### 11.3 Security

- [ ] **JWT Secret:** Unique, strong, not hardcoded
- [ ] **Password Hashing:** User passwords hashed (in auth)
- [ ] **No Sensitive Logs:** Passwords/tokens not logged
- [ ] **CORS Proper:** Only allowed origins permitted
- [ ] **Rate Limiting:** (If implemented) working correctly

---

## 📝 Test Result Summary

Use this table to document your test results:

| Test Case | Expected | Result | Status | Notes |
|-----------|----------|--------|--------|-------|
| Health Check | 200 | | ✅/❌ | |
| Get All Courses | 200, array | | ✅/❌ | |
| Create Course (Inst) | 201 | | ✅/❌ | |
| Create Course (Student) | 403 | | ✅/❌ | |
| Upload Thumbnail | 200 | | ✅/❌ | |
| Add Lecture | 200 | | ✅/❌ | |
| Add Resource | 200 | | ✅/❌ | |
| Enroll (Student) | 200 | | ✅/❌ | |
| Get My Courses | 200, array | | ✅/❌ | |
| Get Course Content | 200 (if enrolled) | | ✅/❌ | |
| Invalid Token | 401 | | ✅/❌ | |
| Missing Auth | 401 | | ✅/❌ | |

---

## ✅ FINAL VERIFICATION SIGN-OFF

**Date:** _____________

**Tested By:** _____________

**Backend Status:** _____ Production Ready / _____ Needs Fixes

**Critical Issues Found:** 

_________________________________________________________________

**Minor Issues to Address:**

_________________________________________________________________

**Overall Comments:**

_________________________________________________________________

---

## 📞 Troubleshooting Guide

### Issue: "CORS blocked request"
- Check `server.js` CORS configuration
- Verify frontend URL is in allowedOrigins
- Test with simple GET request from browser console

### Issue: "Not authorized, token failed"
- Verify JWT_SECRET in .env matches token signing
- Check token expiration (if implemented)
- Decode token to verify structure

### Issue: "File not found at /uploads/..."
- Check file actually uploaded to correct directory
- Verify directory permissions (755)
- Check multer configuration in `middleware/upload.js`

### Issue: "Already enrolled in this course"
- Check MongoDB for duplicate enrollment records
- Verify enrollment uniqueness constraint
- Clear test data if needed

### Issue: "Course not found"
- Verify courseId is valid ObjectId format
- Check MongoDB has courses collection
- Confirm course was actually created

---

**This checklist ensures your backend is production-ready! ✅**
