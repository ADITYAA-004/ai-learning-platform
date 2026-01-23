# Backend Implementation Guide for Smart Video Player

## Required Endpoints

Your backend needs to implement these two new endpoints to support the frontend video player and progress tracking system.

---

## 1. Mark Lecture as Complete

**Endpoint:** `POST /api/progress/lecture/mark`

### Request Body:
```json
{
  "courseId": "course_id_string",
  "lectureId": "lecture_id_string",
  "progressPercent": 100
}
```

### Response:
```json
{
  "success": true,
  "data": {
    "courseId": "course_id_string",
    "courseName": "Course Title",
    "completedLectures": ["lecture_id_1", "lecture_id_2"],
    "totalLectures": 5,
    "percentage": 40,
    "lastUpdated": "2024-01-22T10:30:00Z"
  }
}
```

### Logic:
1. Validate user is enrolled in course
2. Check if lecture belongs to course
3. Add lectureId to user's `completedLectureIds` array (if not already there)
4. Calculate new progress percentage:
   ```
   percentage = (completedLectureIds.length / totalLectures) * 100
   ```
5. Return updated progress object

### Error Responses:
```json
{
  "success": false,
  "error": "User not enrolled in this course"
}
```

---

## 2. Get Course Lecture Progress

**Endpoint:** `GET /api/progress/lectures/:courseId`

### Response:
```json
{
  "success": true,
  "data": {
    "lectures": [
      {
        "_id": "lecture_id_1",
        "title": "Introduction to TypeScript",
        "videoUrl": "https://youtu.be/dQw4w9WgXcQ",
        "duration": "45:30",
        "order": 1,
        "createdAt": "2024-01-15T08:00:00Z",
        "isCompleted": false,
        "progress": 0
      },
      {
        "_id": "lecture_id_2",
        "title": "Setup Development Environment",
        "videoUrl": "https://example.com/video.mp4",
        "duration": "30:15",
        "order": 2,
        "createdAt": "2024-01-15T09:00:00Z",
        "isCompleted": true,
        "progress": 100
      }
    ]
  }
}
```

### Logic:
1. Validate user is enrolled in course
2. Fetch all lectures for course
3. For each lecture, check if lecture._id is in user's completedLectureIds
4. Add `isCompleted: true/false` and `progress: 0 or 100` to each lecture
5. Return sorted by lecture order

### Error Responses:
```json
{
  "success": false,
  "error": "User not enrolled in this course"
}
```

---

## Database Schema Update

Your Progress model should include:

```javascript
const ProgressSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  courseId: {
    type: Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  // ✅ NEW: Array of completed lecture IDs
  completedLectureIds: {
    type: [Schema.Types.ObjectId],
    default: []
  },
  // Keep existing fields
  completedVideos: [String],
  completedPDFs: [String],
  percentComplete: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  lastAccessed: Date,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
})

// Unique index to prevent duplicates
ProgressSchema.index({ userId: 1, courseId: 1 }, { unique: true })
```

---

## Implementation Example (Node.js/Express)

```javascript
// controllers/progressController.js

// Mark Lecture Complete
exports.markLectureComplete = async (req, res) => {
  try {
    const { courseId, lectureId, progressPercent } = req.body
    const userId = req.user._id

    // Validate enrollment
    const enrollment = await Enrollment.findOne({
      userId,
      courseId
    })
    if (!enrollment) {
      return res.status(403).json({ 
        success: false, 
        error: "User not enrolled in this course" 
      })
    }

    // Validate lecture exists and belongs to course
    const lecture = await Lecture.findOne({
      _id: lectureId,
      courseId
    })
    if (!lecture) {
      return res.status(404).json({ 
        success: false, 
        error: "Lecture not found" 
      })
    }

    // Update or create progress
    let progress = await Progress.findOne({ userId, courseId })
    
    if (!progress) {
      progress = new Progress({
        userId,
        courseId,
        completedLectureIds: [lectureId],
        percentComplete: 0
      })
    } else {
      // Add lecture to completed list if not already there
      if (!progress.completedLectureIds.includes(lectureId)) {
        progress.completedLectureIds.push(lectureId)
      }
    }

    // Get total lectures in course
    const totalLectures = await Lecture.countDocuments({ courseId })

    // Calculate percentage
    progress.percentComplete = Math.round(
      (progress.completedLectureIds.length / totalLectures) * 100
    )
    progress.lastAccessed = new Date()
    progress.updatedAt = new Date()

    await progress.save()

    // Populate course info for response
    await progress.populate('courseId', 'title')

    res.json({
      success: true,
      data: {
        courseId: progress.courseId._id,
        courseName: progress.courseId.title,
        completedLectures: progress.completedLectureIds,
        totalLectures,
        percentage: progress.percentComplete,
        lastUpdated: progress.updatedAt
      }
    })
  } catch (error) {
    console.error('Mark lecture complete error:', error)
    res.status(500).json({ 
      success: false, 
      error: error.message 
    })
  }
}

// Get Course Lecture Progress
exports.getCourseLectureProgress = async (req, res) => {
  try {
    const { courseId } = req.params
    const userId = req.user._id

    // Validate enrollment
    const enrollment = await Enrollment.findOne({
      userId,
      courseId
    })
    if (!enrollment) {
      return res.status(403).json({ 
        success: false, 
        error: "User not enrolled in this course" 
      })
    }

    // Get user's progress
    const progress = await Progress.findOne({ userId, courseId })
    const completedLectureIds = progress?.completedLectureIds || []

    // Get all lectures
    const lectures = await Lecture.find({ courseId })
      .select('_id title videoUrl duration order createdAt')
      .sort('order')

    // Add completion status to each lecture
    const lecturesWithProgress = lectures.map(lecture => ({
      ...lecture.toObject(),
      isCompleted: completedLectureIds.includes(lecture._id.toString()),
      progress: completedLectureIds.includes(lecture._id.toString()) ? 100 : 0
    }))

    res.json({
      success: true,
      data: {
        lectures: lecturesWithProgress
      }
    })
  } catch (error) {
    console.error('Get lecture progress error:', error)
    res.status(500).json({ 
      success: false, 
      error: error.message 
    })
  }
}
```

---

## Route Configuration

```javascript
// routes/progress.js
const express = require('express')
const router = express.Router()
const progressController = require('../controllers/progressController')
const authMiddleware = require('../middleware/auth')

// Existing routes
router.get('/my', authMiddleware, progressController.getAllProgress)
router.get('/:courseId', authMiddleware, progressController.getProgress)
router.post('/mark', authMiddleware, progressController.updateProgress)

// ✅ NEW ROUTES
router.post('/lecture/mark', authMiddleware, progressController.markLectureComplete)
router.get('/lectures/:courseId', authMiddleware, progressController.getCourseLectureProgress)

module.exports = router
```

---

## Important Notes

### Progress Calculation Rules:
- **Only** count lectures in `completedLectureIds`
- Never set progress to 100% by default
- Progress = (completedLectures / totalLectures) × 100
- If totalLectures is 0, progress should be 0 (not undefined)

### Data Integrity:
- Use unique index on (userId, courseId) to prevent duplicate progress records
- Always check enrollment before updating progress
- Always validate lecture belongs to course

### Performance:
- Index on `completedLectureIds` if querying for completed lectures
- Consider caching total lecture count per course

---

## Testing

### Test Case 1: Mark First Lecture Complete
```bash
curl -X POST http://localhost:5000/api/progress/lecture/mark \
  -H "Authorization: Bearer token" \
  -H "Content-Type: application/json" \
  -d '{
    "courseId": "course_id",
    "lectureId": "lecture_id_1",
    "progressPercent": 100
  }'
```

Expected: Progress = 1/5 = 20%

### Test Case 2: Mark Same Lecture Again
```bash
# Same request as above
```

Expected: Progress remains 20% (no duplicate)

### Test Case 3: Get Progress for Course
```bash
curl http://localhost:5000/api/progress/lectures/course_id \
  -H "Authorization: Bearer token"
```

Expected: Returns all lectures with isCompleted status

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Progress stuck at 0% | Check if completedLectureIds is being populated correctly |
| Progress jumps to 100% | Verify calculation: (completed / total) * 100 |
| Lectures not showing complete | Ensure lectureId is in completedLectureIds array |
| Duplicate completions | Add check: `if (!array.includes(id)) { array.push(id) }` |
