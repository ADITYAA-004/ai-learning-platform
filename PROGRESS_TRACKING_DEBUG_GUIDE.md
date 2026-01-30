# Progress Tracking Debug Guide

## Quick Start
1. **Restart Backend**: Stop the backend server and restart it to pick up the new debug logging
2. **Clear Browser Cache**: Open DevTools (F12) → Application → Clear all cookies and cache
3. **Test**: Open a course and check a lecture/resource checkbox
4. **Monitor**: Watch BOTH browser console and backend terminal for logs

## Backend Debug Logs Location
**File**: `backend/controllers/progressController.js`
**What to Look For**: 
- `📍 [markLectureComplete]` - Lecture marking flow
- `📍 [markResourceComplete]` - Resource marking flow
- `📍 [getCourseProgress]` - Progress retrieval
- `📊 [calculateProgress]` - Progress calculation

## Frontend Debug Logs Location
**File**: `v0-ai-learning-platform/app/(dashboard)/courses/[courseId]/page.tsx`
**What to Look For**:
- `🎬 [handleLectureToggle]` - Lecture toggle flow
- `📁 [handleResourceToggle]` - Resource toggle flow
- `🔄 [loadProgress]` - Progress loading on page load

## Expected Log Flow

### When Checking a Lecture:

**Frontend Console**:
```
🎬 [handleLectureToggle] Toggling lecture: 64a7b2c3d4e5f6789...
🎬 [handleLectureToggle] Is completed: false
🎬 [handleLectureToggle] CompletedLectures array: []
🎬 [handleLectureToggle] Marking lecture
🎬 [handleLectureToggle] Mark result: { data: { success: true, message: '...', progress: 20, completedLectures: [...] } }
🎬 [handleLectureToggle] State updated - progress: 20
```

**Backend Console**:
```
📍 [markLectureComplete] Route hit with: { courseId: '...', lectureId: '...', userId: '...' }
📍 [markLectureComplete] Enrollment found: true
📍 [markLectureComplete] Before update - completedLectures: []
📍 [markLectureComplete] Added lecture: 64a7b2c3d4e5f6789...
📍 [markLectureComplete] Course found: true Lectures: 5 Resources: 3
📊 [calculateProgress] Calculation: { completedLectures: 1, completedResources: 0, totalLectures: 5, totalResources: 3, totalItems: 8, completedItems: 1, percentage: 12 }
📍 [markLectureComplete] Calculated progress: 12
📍 [markLectureComplete] Enrollment saved. New progress: 12
```

## Troubleshooting

### Scenario 1: No logs appearing at all
**Possible Causes**:
- Backend not restarted after code changes
- Routes not being hit (API endpoint not called)
- Auth middleware failing

**Fix**:
1. Stop backend: `Ctrl+C`
2. Restart: `npm start` or `node server.js`
3. Check browser console for any network errors (Network tab)
4. Verify auth token is present in localStorage

### Scenario 2: Backend logs show progress calculated, but frontend not updating
**Possible Causes**:
- `result.data` is undefined (response format issue)
- State update not happening
- API response format mismatch

**Fix**:
1. Check `🎬 [handleLectureToggle] Mark result:` log
2. Should show `data: { progress: XX, completedLectures: [...] }`
3. If no `data` property, the API response format is wrong
4. Check `backend/controllers/progressController.js` response format

### Scenario 3: Progress stays at 0% even after logs show calculation
**Possible Causes**:
- Database not saving progress field
- Wrong field names in Enrollment model
- Progress calculation returning 0

**Fix**:
1. Check `📊 [calculateProgress]` shows correct percentage
2. Check `totalItems` is not 0 (if 0, course has no lectures/resources)
3. Check `completedItems` is being counted
4. Verify lectures and resources arrays exist on course

### Scenario 4: Getting "Enrollment not found" error
**Possible Causes**:
- User not enrolled in course
- UserId/courseId mismatch
- Enrollment not created during enrollment process

**Fix**:
1. Verify student is enrolled in the course first
2. Check enrollment exists: In MongoDB, find Enrollment collection
3. `db.enrollments.findOne({ user: ObjectId("..."), course: ObjectId("...") })`

## API Response Format Check

### What the API should return:

**Success (200)**:
```json
{
  "success": true,
  "message": "Lecture marked as complete",
  "progress": 20,
  "completedLectures": ["64a7b2c3d4e5f6789...", "..."]
}
```

### In Frontend Console
Type this to check the last API response:
```javascript
// Get the last response from a fetch
console.log('Last API Response Check');
// Then check all the 🎬 logs
```

## MongoDB Data Check

Run these queries to verify data structure:

```javascript
// Connect to MongoDB and run:

// 1. Check enrollments exist
db.enrollments.find({ course: ObjectId("YOUR_COURSE_ID") })

// 2. Check lectures have _id
db.courses.findOne({ _id: ObjectId("YOUR_COURSE_ID") }, { lectures: 1 })

// 3. Check resources have _id  
db.courses.findOne({ _id: ObjectId("YOUR_COURSE_ID") }, { resources: 1 })
```

## Common Issues & Solutions

| Issue | Check | Solution |
|-------|-------|----------|
| Progress = 0% | `totalItems` calculation | Ensure course has lectures and/or resources |
| API 404 | `📍 [markLectureComplete] Enrollment found:` | User must be enrolled first |
| No state update | `🎬 [handleLectureToggle] State updated` log missing | Check result.data exists |
| API returns error | Backend console | Look for error messages in the marked routes |
| Checkbox unchecks immediately | `isCompleted` check | Make sure completed arrays are updated |

## Testing Checklist

- [ ] Backend restarted
- [ ] Browser cache cleared
- [ ] Student logged in
- [ ] Student enrolled in course
- [ ] Open course page
- [ ] Check browser console (F12 → Console tab)
- [ ] Check for 🎬 logs when clicking checkbox
- [ ] Check backend terminal for 📍 and 📊 logs
- [ ] Verify progress increases
- [ ] Uncheck and verify progress decreases

## Next Steps

After collecting logs:
1. Share all 🎬 and 📍 logs
2. Share any error messages
3. Share what's missing from expected flow
4. I'll identify the exact issue

## Quick Command Reference

**Restart Backend**:
```bash
# In backend folder
npm start
```

**Clear Frontend Cache** (in browser):
- F12 → Application → Clear site data
- Refresh page

**Monitor Backend Logs**:
- Keep terminal visible while testing
- Look for 📍 and 📊 markers

**Monitor Frontend Logs**:
- F12 → Console tab
- Look for 🎬 and 📁 markers
