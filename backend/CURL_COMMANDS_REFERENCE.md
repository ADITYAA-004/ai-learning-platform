# Ed-Tech Backend - CURL Commands Reference

## 🔧 Setup Variables

```bash
# Set these in your terminal before running commands
export BASE_URL="http://localhost:5000"
export STUDENT_TOKEN="your-student-jwt-token-here"
export INSTRUCTOR_TOKEN="your-instructor-jwt-token-here"
export COURSE_ID="your-course-id-here"
export NEW_COURSE_ID="your-new-course-id-here"
```

---

## ✅ PUBLIC ENDPOINTS (No Authentication)

### 1️⃣ Health Check
**Endpoint:** `GET /api/health`

```bash
curl -X GET "$BASE_URL/api/health" \
  -H "Content-Type: application/json" \
  -w "\nStatus: %{http_code}\n"
```

**Expected Response (200):**
```json
{
  "status": "OK",
  "timestamp": "2025-01-23T10:30:00.000Z"
}
```

---

### 2️⃣ Get All Courses (Public)
**Endpoint:** `GET /api/courses`

```bash
curl -X GET "$BASE_URL/api/courses" \
  -H "Content-Type: application/json" \
  -w "\nStatus: %{http_code}\n"
```

**Expected Response (200):**
```json
{
  "success": true,
  "count": 5,
  "courses": [
    {
      "_id": "course-id-123",
      "title": "Python Basics",
      "description": "Learn Python fundamentals",
      "price": 99,
      "category": "Programming",
      "createdBy": {
        "_id": "user-id",
        "name": "Instructor Name",
        "email": "instructor@example.com"
      },
      "thumbnail": "/uploads/thumbnails/thumbnail-123.jpg",
      "lectures": [],
      "resources": [],
      "createdAt": "2025-01-20T08:00:00.000Z"
    }
  ]
}
```

---

### 3️⃣ Get Single Course Details (Public)
**Endpoint:** `GET /api/courses/:courseId`

```bash
# Replace COURSE_ID with actual course ID
curl -X GET "$BASE_URL/api/courses/$COURSE_ID" \
  -H "Content-Type: application/json" \
  -w "\nStatus: %{http_code}\n"
```

**Expected Response (200):**
```json
{
  "success": true,
  "course": {
    "_id": "course-id-123",
    "title": "Python Basics",
    "description": "Learn Python fundamentals",
    "price": 99,
    "category": "Programming",
    "createdBy": {
      "_id": "user-id",
      "name": "Instructor Name",
      "email": "instructor@example.com"
    },
    "thumbnail": "/uploads/thumbnails/thumbnail-123.jpg",
    "lectures": [],
    "resources": []
  }
}
```

---

## 👨‍🏫 INSTRUCTOR ENDPOINTS (JWT Required + role: instructor)

### 4️⃣ Create Course
**Endpoint:** `POST /api/courses`
**Auth:** Required (instructor only)

```bash
curl -X POST "$BASE_URL/api/courses" \
  -H "Authorization: Bearer $INSTRUCTOR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Advanced Python",
    "description": "Master advanced Python concepts",
    "price": 199,
    "category": "Programming"
  }' \
  -w "\nStatus: %{http_code}\n"
```

**Expected Response (201):**
```json
{
  "success": true,
  "message": "Course created successfully",
  "course": {
    "_id": "new-course-id-456",
    "title": "Advanced Python",
    "description": "Master advanced Python concepts",
    "price": 199,
    "category": "Programming",
    "createdBy": "instructor-id",
    "lectures": [],
    "resources": [],
    "createdAt": "2025-01-23T10:30:00.000Z"
  }
}
```

---

### 5️⃣ Upload Course Thumbnail
**Endpoint:** `PUT /api/courses/:courseId/thumbnail`
**Auth:** Required (instructor only)
**Content-Type:** multipart/form-data

```bash
# Create a test image if you don't have one
# On Linux/Mac:
dd if=/dev/zero bs=1024 count=10 | convert -size 100x100 xc:blue - > test-thumbnail.jpg

# On Windows (PowerShell):
# Save a test image to test-thumbnail.jpg

curl -X PUT "$BASE_URL/api/courses/$NEW_COURSE_ID/thumbnail" \
  -H "Authorization: Bearer $INSTRUCTOR_TOKEN" \
  -F "thumbnail=@test-thumbnail.jpg" \
  -w "\nStatus: %{http_code}\n"
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Thumbnail updated",
  "course": {
    "_id": "new-course-id-456",
    "title": "Advanced Python",
    "thumbnail": "/uploads/thumbnails/thumbnail-1234567890.jpg",
    "lectures": [],
    "resources": []
  }
}
```

---

### 6️⃣ Add Lecture with Video
**Endpoint:** `POST /api/courses/:courseId/lectures`
**Auth:** Required (instructor only)
**Content-Type:** multipart/form-data

```bash
# Create a small test video file (requires ffmpeg)
# ffmpeg -f lavfi -i testsrc=duration=5:size=320x240:rate=1 test-video.mp4

# Or create a minimal MP4 file - for testing, you can use a small existing video

curl -X POST "$BASE_URL/api/courses/$NEW_COURSE_ID/lectures" \
  -H "Authorization: Bearer $INSTRUCTOR_TOKEN" \
  -F "title=Chapter 1: Introduction" \
  -F "video=@test-video.mp4" \
  -w "\nStatus: %{http_code}\n"
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Lecture added",
  "course": {
    "_id": "new-course-id-456",
    "title": "Advanced Python",
    "lectures": [
      {
        "_id": "lecture-id-789",
        "title": "Chapter 1: Introduction",
        "videoUrl": "/uploads/videos/video-1234567890.mp4",
        "createdAt": "2025-01-23T10:35:00.000Z"
      }
    ],
    "resources": []
  }
}
```

---

### 7️⃣ Add Course Resource (PDF)
**Endpoint:** `POST /api/courses/:courseId/resources`
**Auth:** Required (instructor only)
**Content-Type:** multipart/form-data

```bash
# Create a test PDF if you don't have one
# On Linux/Mac using text2pdf or similar
# echo "Test PDF Content" > test-resource.txt

curl -X POST "$BASE_URL/api/courses/$NEW_COURSE_ID/resources" \
  -H "Authorization: Bearer $INSTRUCTOR_TOKEN" \
  -F "title=Chapter 1 Study Guide" \
  -F "pdf=@test-resource.pdf" \
  -w "\nStatus: %{http_code}\n"
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Resource added",
  "course": {
    "_id": "new-course-id-456",
    "title": "Advanced Python",
    "lectures": [],
    "resources": [
      {
        "_id": "resource-id-111",
        "title": "Chapter 1 Study Guide",
        "pdfUrl": "/uploads/pdfs/pdf-1234567890.pdf",
        "uploadedAt": "2025-01-23T10:40:00.000Z"
      }
    ]
  }
}
```

---

## 👨‍🎓 STUDENT ENDPOINTS (JWT Required + role: student)

### 8️⃣ Enroll in Course
**Endpoint:** `POST /api/courses/:courseId/enroll`
**Auth:** Required (student only)

```bash
curl -X POST "$BASE_URL/api/courses/$COURSE_ID/enroll" \
  -H "Authorization: Bearer $STUDENT_TOKEN" \
  -H "Content-Type: application/json" \
  -w "\nStatus: %{http_code}\n"
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Enrolled successfully",
  "enrollment": {
    "_id": "enrollment-id-222",
    "user": "student-user-id",
    "course": "course-id-123",
    "enrolledAt": "2025-01-23T10:45:00.000Z"
  }
}
```

**Error Response (400) - Already Enrolled:**
```json
{
  "success": false,
  "message": "Already enrolled in this course",
  "code": "ALREADY_ENROLLED"
}
```

---

### 9️⃣ Get My Enrolled Courses
**Endpoint:** `GET /api/courses/enrollment/my-courses`
**Auth:** Required (student)

```bash
curl -X GET "$BASE_URL/api/courses/enrollment/my-courses" \
  -H "Authorization: Bearer $STUDENT_TOKEN" \
  -H "Content-Type: application/json" \
  -w "\nStatus: %{http_code}\n"
```

**Expected Response (200):**
```json
{
  "success": true,
  "count": 3,
  "courses": [
    {
      "_id": "course-id-123",
      "title": "Python Basics",
      "description": "Learn Python fundamentals",
      "price": 99,
      "category": "Programming",
      "createdBy": {
        "_id": "instructor-id",
        "name": "John Doe",
        "email": "john@example.com"
      },
      "thumbnail": "/uploads/thumbnails/thumbnail-123.jpg",
      "lectures": [],
      "resources": []
    }
  ]
}
```

---

### 🔟 Get Course Content (Only If Enrolled)
**Endpoint:** `GET /api/courses/content/:courseId`
**Auth:** Required (student)
**Note:** Returns lectures + resources ONLY if student is enrolled

```bash
curl -X GET "$BASE_URL/api/courses/content/$COURSE_ID" \
  -H "Authorization: Bearer $STUDENT_TOKEN" \
  -H "Content-Type: application/json" \
  -w "\nStatus: %{http_code}\n"
```

**Expected Response (200) - If Enrolled:**
```json
{
  "success": true,
  "course": {
    "_id": "course-id-123",
    "title": "Python Basics",
    "description": "Learn Python fundamentals",
    "createdBy": {
      "_id": "instructor-id",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "thumbnail": "/uploads/thumbnails/thumbnail-123.jpg",
    "lectures": [
      {
        "_id": "lecture-id-1",
        "title": "Chapter 1",
        "videoUrl": "/uploads/videos/video-123.mp4",
        "createdAt": "2025-01-20T09:00:00.000Z"
      }
    ],
    "resources": [
      {
        "_id": "resource-id-1",
        "title": "Study Guide",
        "pdfUrl": "/uploads/pdfs/pdf-456.pdf",
        "uploadedAt": "2025-01-20T09:15:00.000Z"
      }
    ]
  }
}
```

**Error Response (403) - Not Enrolled:**
```json
{
  "success": false,
  "message": "Not enrolled in this course",
  "code": "NOT_ENROLLED"
}
```

---

## ❌ AUTHORIZATION TESTS (Negative Cases)

### ❌ Test 1: Student Cannot Create Course
**Expected:** 403 Forbidden

```bash
curl -X POST "$BASE_URL/api/courses" \
  -H "Authorization: Bearer $STUDENT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Unauthorized Course",
    "description": "Should fail"
  }' \
  -w "\nStatus: %{http_code}\n"
```

**Expected Response (403):**
```json
{
  "success": false,
  "message": "Access denied. Required role: instructor, your role: student",
  "code": "AUTH_INSUFFICIENT_ROLE",
  "required": "instructor",
  "actual": "student"
}
```

---

### ❌ Test 2: Invalid Token
**Expected:** 401 Unauthorized

```bash
curl -X GET "$BASE_URL/api/courses/enrollment/my-courses" \
  -H "Authorization: Bearer invalid.jwt.token.fake" \
  -H "Content-Type: application/json" \
  -w "\nStatus: %{http_code}\n"
```

**Expected Response (401):**
```json
{
  "success": false,
  "message": "Not authorized, token failed",
  "code": "AUTH_ERROR"
}
```

---

### ❌ Test 3: Missing Authorization Header
**Expected:** 401 Unauthorized

```bash
curl -X GET "$BASE_URL/api/courses/enrollment/my-courses" \
  -H "Content-Type: application/json" \
  -w "\nStatus: %{http_code}\n"
```

**Expected Response (401):**
```json
{
  "success": false,
  "message": "Not authorized - no user found",
  "code": "AUTH_NO_USER"
}
```

---

## 📁 FILE UPLOAD VERIFICATION

### Check Upload Directories
```bash
# Verify directories exist and are accessible
ls -la uploads/
ls -la uploads/thumbnails/
ls -la uploads/videos/
ls -la uploads/pdfs/

# Verify files are being created
find uploads/ -type f -mtime -1  # Files modified in last 24 hours

# Check file permissions
chmod -R 755 uploads/  # Make readable
```

### Test File Serving
```bash
# Get a thumbnail URL from a course, then test:
curl -X GET "$BASE_URL/uploads/thumbnails/thumbnail-1234567890.jpg" \
  -w "\nStatus: %{http_code}\n"

# Should return 200 with image data
```

---

## 🧪 Quick Test Script
Save as `test-all-endpoints.sh`:

```bash
#!/bin/bash

BASE_URL="http://localhost:5000"
STUDENT_TOKEN="$1"
INSTRUCTOR_TOKEN="$2"

echo "🧪 Testing Ed-Tech Backend..."

echo -e "\n✅ Testing Health Check..."
curl -s "$BASE_URL/api/health" | jq .

echo -e "\n✅ Testing Get All Courses..."
curl -s "$BASE_URL/api/courses" | jq '.count'

echo -e "\n✅ Testing Get My Courses (Student)..."
curl -s -H "Authorization: Bearer $STUDENT_TOKEN" "$BASE_URL/api/courses/enrollment/my-courses" | jq '.count'

echo -e "\n✅ All tests completed!"
```

Usage:
```bash
chmod +x test-all-endpoints.sh
./test-all-endpoints.sh "student-token" "instructor-token"
```

---

## 📊 Response Code Summary

| Code | Meaning | Common Cause |
|------|---------|--------------|
| 200  | OK | Request successful |
| 201  | Created | Resource created (POST endpoints) |
| 400  | Bad Request | Missing/invalid fields |
| 401  | Unauthorized | Missing or invalid token |
| 403  | Forbidden | Insufficient role permissions |
| 404  | Not Found | Course/resource doesn't exist |
| 500  | Server Error | Backend error |

---

## 🔐 Security Checklist

- ✅ All authenticated endpoints require `Authorization: Bearer <token>`
- ✅ Student tokens cannot access instructor endpoints
- ✅ Instructors cannot enroll in courses
- ✅ Students only see content from enrolled courses
- ✅ File uploads are type-checked (jpg/png for thumbnails, mp4 for videos, pdf for resources)
- ✅ Files served from `/uploads/` directory with correct CORS headers
