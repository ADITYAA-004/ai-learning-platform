# 🔌 Quiz API Endpoints - Complete Reference

## BASE URL
```
http://localhost:5000/api/quiz
```

---

## 📋 ENDPOINTS (6 Total)

### 1️⃣ CREATE QUIZ (Instructor Only)
```
POST /api/quiz/:courseId
Authorization: Bearer TOKEN (Instructor token)
Content-Type: application/json

BODY:
{
  "title": "Introduction to React Quiz",
  "description": "Test your React knowledge",
  "passingScore": 75,
  "timeLimit": 45,
  "questions": [
    {
      "question": "What is React?",
      "options": [
        "A JavaScript library for building UIs",
        "A Python framework",
        "A database",
        "A CSS preprocessor"
      ],
      "correctAnswer": 0,
      "points": 25
    },
    {
      "question": "Which hook is used for state management?",
      "options": [
        "useEffect",
        "useState",
        "useContext",
        "useReducer"
      ],
      "correctAnswer": 1,
      "points": 25
    },
    {
      "question": "What is JSX?",
      "options": [
        "JavaScript XML",
        "JSON Extension",
        "Java Script Extra",
        "None of above"
      ],
      "correctAnswer": 0,
      "points": 25
    },
    {
      "question": "What is Virtual DOM?",
      "options": [
        "A copy of real DOM kept in memory",
        "A type of database",
        "A CSS framework",
        "A browser feature"
      ],
      "correctAnswer": 0,
      "points": 25
    }
  ]
}

RESPONSE (201 Created):
{
  "success": true,
  "message": "Quiz created",
  "data": {
    "_id": "123abc...",
    "course": "courseId",
    "title": "Introduction to React Quiz",
    "passingScore": 75,
    "totalQuestions": 4,
    "totalPoints": 100,
    "createdAt": "2026-01-26T10:30:00Z"
  }
}
```

---

### 2️⃣ GET QUIZ (Student Only - 100% Progress Required)
```
GET /api/quiz/:courseId
Authorization: Bearer TOKEN (Student token)

RESPONSE (200 OK):
{
  "success": true,
  "data": {
    "_id": "123abc...",
    "title": "Introduction to React Quiz",
    "description": "Test your React knowledge",
    "timeLimit": 45,
    "passingScore": 75,
    "totalPoints": 100,
    "totalQuestions": 4,
    "questions": [
      {
        "_id": "q1",
        "question": "What is React?",
        "options": [
          "A JavaScript library for building UIs",
          "A Python framework",
          "A database",
          "A CSS preprocessor"
        ],
        "points": 25
      },
      ...
    ]
  }
}

ERROR CASES:
{
  "success": false,
  "message": "Complete all course content to unlock quiz",
  "progress": 85
}

{
  "success": false,
  "message": "Not enrolled in this course"
}
```

---

### 3️⃣ SUBMIT QUIZ (Student Only)
```
POST /api/quiz/:courseId/:quizId/submit
Authorization: Bearer TOKEN (Student token)
Content-Type: application/json

BODY:
{
  "answers": [0, 1, 0, 0],
  "timeSpent": 20
}

RESPONSE (200 OK):
{
  "success": true,
  "message": "Quiz passed!",
  "data": {
    "passed": true,
    "score": 75,
    "pointsEarned": 75,
    "totalPoints": 100,
    "certificate": "CERT-2026-A1B2C3D4",
    "attemptNumber": 1,
    "results": [
      {
        "questionIndex": 0,
        "selectedAnswer": 0,
        "correctAnswer": 0,
        "isCorrect": true,
        "points": 25
      },
      {
        "questionIndex": 1,
        "selectedAnswer": 1,
        "correctAnswer": 1,
        "isCorrect": true,
        "points": 25
      },
      {
        "questionIndex": 2,
        "selectedAnswer": 0,
        "correctAnswer": 2,
        "isCorrect": false,
        "points": 0
      },
      {
        "questionIndex": 3,
        "selectedAnswer": 0,
        "correctAnswer": 0,
        "isCorrect": true,
        "points": 25
      }
    ]
  }
}

FAILURE RESPONSE (200 OK - Still successful submission):
{
  "success": true,
  "message": "Quiz completed",
  "data": {
    "passed": false,
    "score": 50,
    "pointsEarned": 50,
    "totalPoints": 100,
    "certificate": null,
    "attemptNumber": 1,
    "results": [...]
  }
}
```

---

### 4️⃣ GET QUIZ ATTEMPTS (Student Only)
```
GET /api/quiz/:courseId/attempts
Authorization: Bearer TOKEN (Student token)

RESPONSE (200 OK):
{
  "success": true,
  "data": [
    {
      "_id": "attempt1",
      "attemptNumber": 1,
      "score": 50,
      "passed": false,
      "timeSpent": 25,
      "pointsEarned": 50,
      "completedAt": "2026-01-26T10:15:00Z",
      "createdAt": "2026-01-26T10:15:00Z"
    },
    {
      "_id": "attempt2",
      "attemptNumber": 2,
      "score": 85,
      "passed": true,
      "timeSpent": 20,
      "pointsEarned": 85,
      "completedAt": "2026-01-26T10:45:00Z",
      "createdAt": "2026-01-26T10:45:00Z"
    }
  ]
}
```

---

### 5️⃣ GET CERTIFICATE (Student Only)
```
GET /api/quiz/:courseId/certificate
Authorization: Bearer TOKEN (Student token)

RESPONSE (200 OK):
{
  "success": true,
  "data": {
    "_id": "cert123",
    "certificateId": "CERT-2026-A1B2C3D4",
    "score": 85,
    "issuedAt": "2026-01-26T10:45:00Z",
    "student": {
      "_id": "student123",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "course": {
      "_id": "course123",
      "title": "Introduction to React"
    }
  }
}

ERROR (Certificate not found):
{
  "success": false,
  "message": "Certificate not found"
}
```

---

### 6️⃣ VERIFY CERTIFICATE (Public - No Auth)
```
GET /api/quiz/verify/:certificateId
(No Authorization required)

RESPONSE (200 OK):
{
  "success": true,
  "message": "Certificate verified",
  "data": {
    "_id": "cert123",
    "certificateId": "CERT-2026-A1B2C3D4",
    "score": 85,
    "issuedAt": "2026-01-26T10:45:00Z",
    "student": {
      "_id": "student123",
      "name": "John Doe"
    },
    "course": {
      "_id": "course123",
      "title": "Introduction to React"
    }
  }
}

ERROR (Invalid certificate):
{
  "success": false,
  "message": "Certificate not found"
}
```

---

## 🔑 Parameter Types

### Path Parameters
```
:courseId    - MongoDB ObjectId of the course
:quizId      - MongoDB ObjectId of the quiz
:certificateId - String in format "CERT-YYYY-XXXXXXXX"
```

### Body Parameters
```
title           - String, required for quiz creation
description     - String, optional
passingScore    - Number (0-100), optional, default 70
timeLimit       - Number (minutes), optional, default 30
questions       - Array of question objects
  - question: String, required
  - options: Array of strings, required (4 options)
  - correctAnswer: Number (0-3), required
  - points: Number, optional, default 10
answers         - Array of numbers (0-3), one per question
timeSpent       - Number (minutes), optional
```

---

## ⚠️ Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Please answer all questions before submitting."
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Not authorized"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "Not authorized to create quiz for this course"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Quiz not found"
}
```

### 500 Server Error
```json
{
  "success": false,
  "message": "Failed to submit quiz",
  "error": "Error details"
}
```

---

## 📡 cURL Examples

### Create Quiz
```bash
curl -X POST http://localhost:5000/api/quiz/courseId \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d @quiz_data.json
```

### Get Quiz
```bash
curl -X GET http://localhost:5000/api/quiz/courseId \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Submit Quiz
```bash
curl -X POST http://localhost:5000/api/quiz/courseId/quizId/submit \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"answers": [0,1,2,3], "timeSpent": 20}'
```

### Get Attempts
```bash
curl -X GET http://localhost:5000/api/quiz/courseId/attempts \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Get Certificate
```bash
curl -X GET http://localhost:5000/api/quiz/courseId/certificate \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Verify Certificate
```bash
curl -X GET http://localhost:5000/api/quiz/verify/CERT-2026-A1B2C3D4
```

---

## 🧪 Postman Setup

Import these into Postman as environment variables:
```
{{BASE_URL}} = http://localhost:5000
{{API}} = {{BASE_URL}}/api
{{QUIZ_URL}} = {{API}}/quiz
{{INSTRUCTOR_TOKEN}} = your_instructor_token
{{STUDENT_TOKEN}} = your_student_token
{{COURSE_ID}} = your_course_id
{{QUIZ_ID}} = your_quiz_id
```

Then use:
```
POST {{QUIZ_URL}}/{{COURSE_ID}}
GET {{QUIZ_URL}}/{{COURSE_ID}}
etc.
```

---

## 🔐 Authentication

All endpoints except `GET /api/quiz/verify/:certificateId` require:
```
Authorization: Bearer <JWT_TOKEN>
```

The token should be obtained from login:
- Instructor: Login as instructor → use that token
- Student: Login as student → use that token

---

## 📊 Response Status Codes

| Code | Meaning | When |
|------|---------|------|
| 200 | OK | Get, submit, verify operations |
| 201 | Created | Quiz creation successful |
| 400 | Bad Request | Invalid data or missing answers |
| 401 | Unauthorized | No token or invalid token |
| 403 | Forbidden | Not enrolled or not instructor |
| 404 | Not Found | Quiz/course/certificate not found |
| 500 | Server Error | Database or server error |

---

**Updated**: January 26, 2026
**Status**: Ready for API Testing
