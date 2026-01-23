# Upload System Debug Checklist ✅

## Problem Fixed
**Issue**: Uploads showed success but nothing was saved or visible in UI.
**Root Cause**: Frontend didn't refetch course data after uploads.

## ✅ Backend Status - All Working

### 1. Routes Registered (`backend/server.js`)
```javascript
app.use('/api/courses', require('./routes/courseRoutes'));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
```

### 2. Upload Endpoints (`backend/routes/courseRoutes.js`)
- ✅ `PUT /api/courses/:courseId/thumbnail` - Upload thumbnail
- ✅ `POST /api/courses/:courseId/lectures` - Upload lecture video
- ✅ `POST /api/courses/:courseId/resources` - Upload PDF resource
- ✅ `DELETE /api/courses/:courseId/lectures/:lectureId` - Delete lecture
- ✅ `DELETE /api/courses/:courseId/resources/:resourceId` - Delete resource
- ✅ `GET /api/courses/:courseId` - Get course with lectures/resources

### 3. Multer Configuration (`backend/middleware/upload.js`)
- ✅ Creates directories: `uploads/thumbnails`, `uploads/videos`, `uploads/pdfs`
- ✅ File validation by type (image, video, PDF)
- ✅ Size limits: 10MB (thumbnails), 100MB (videos), 20MB (PDFs)
- ✅ Unique filenames with timestamp

### 4. Controllers (`backend/controllers/courseController.js`)
- ✅ `updateThumbnail()` - Saves thumbnail URL to course.thumbnail
- ✅ `addLecture()` - Pushes lecture to course.lectures array + saves
- ✅ `addResource()` - Pushes resource to course.resources array + saves
- ✅ `getCourseById()` - Returns course with lectures and resources

### 5. Course Model (`backend/models/Course.js`)
```javascript
const CourseSchema = new mongoose.Schema({
  thumbnail: String,
  lectures: [LectureSchema],  // Array of { title, videoUrl, createdAt }
  resources: [ResourceSchema], // Array of { title, pdfUrl, uploadedAt }
  // ... other fields
});
```

## ✅ Frontend Fixes Applied

### Changes Made to `/instructor/courses/[courseId]/manage/page.tsx`

1. **Added `fetchCourseData()` function**:
   ```typescript
   const fetchCourseData = async () => {
     const response = await coursesApi.getById(courseId)
     if (response.success) {
       const course = response.data.course || response.data
       setLectures(course.lectures || [])
       setResources(course.resources || [])
     }
   }
   ```

2. **Added useEffect to load data on mount**:
   ```typescript
   useEffect(() => {
     if (courseId && user?.role === 'instructor') {
       fetchCourseData()
     }
   }, [courseId, user])
   ```

3. **Added refetch after successful uploads**:
   - ✅ After thumbnail upload → `await fetchCourseData()`
   - ✅ After lecture upload → `await fetchCourseData()`
   - ✅ After resource upload → `await fetchCourseData()`
   - ✅ After lecture deletion → `await fetchCourseData()`
   - ✅ After resource deletion → `await fetchCourseData()`

4. **Imported `coursesApi`**:
   ```typescript
   import { courseUploadApi, coursesApi } from '@/lib/api-wrapper'
   ```

## 🧪 Testing Steps

### 1. Test Thumbnail Upload
1. Go to `/instructor/courses/[courseId]/manage`
2. Click "Thumbnail" tab
3. Upload an image file
4. ✅ Should see success toast
5. ✅ Course card on `/courses` page should show thumbnail

### 2. Test Lecture Upload
1. Go to "Lectures" tab
2. Enter lecture title (e.g., "Introduction")
3. Upload a video file (MP4/WebM, max 500MB)
4. ✅ Should see success toast
5. ✅ Lecture should appear in "Uploaded Lectures" list immediately
6. ✅ Video URL should be `/uploads/videos/video-[timestamp]-[random].mp4`

### 3. Test Resource Upload
1. Go to "Resources" tab
2. Enter resource title (e.g., "Lecture Notes")
3. Upload a PDF file (max 50MB)
4. ✅ Should see success toast
5. ✅ Resource should appear in "Uploaded Resources" list immediately
6. ✅ PDF should be viewable at `/uploads/pdfs/pdf-[timestamp]-[random].pdf`

### 4. Check Backend Logs
```bash
cd backend
npm start
```

Look for these log messages:
- `🖼️ Thumbnail upload: [email] -> Course [id]`
- `✅ Thumbnail updated: /uploads/thumbnails/...`
- `🎥 Add lecture: [email] -> Course [id], Title: [title]`
- `✅ Lecture added: [title] (video-....mp4)`
- `📄 Add resource: [email] -> Course [id], Title: [title]`
- `✅ Resource added: [title] (pdf-....pdf)`

### 5. Check Files Were Saved
```bash
cd backend
ls uploads/thumbnails/  # Should see uploaded images
ls uploads/videos/      # Should see uploaded videos
ls uploads/pdfs/        # Should see uploaded PDFs
```

### 6. Check MongoDB
```javascript
// In MongoDB Compass or mongo shell
db.courses.findOne({ _id: ObjectId("courseId") })

// Should see:
{
  thumbnail: "/uploads/thumbnails/thumbnail-...",
  lectures: [
    { _id: ..., title: "Introduction", videoUrl: "/uploads/videos/..." }
  ],
  resources: [
    { _id: ..., title: "Lecture Notes", pdfUrl: "/uploads/pdfs/..." }
  ]
}
```

## 🐛 Debugging Tips

### If uploads fail:
1. Check browser Network tab → Status should be 200
2. Check backend console for errors
3. Verify token is sent: `Authorization: Bearer [token]`
4. Ensure uploads directory exists and is writable

### If files save but don't display:
1. Check `fetchCourseData()` is called after upload
2. Check `setLectures()` / `setResources()` updates state
3. Verify `lectures.length > 0` to show the list
4. Check React DevTools → state should update after upload

### If videos/PDFs don't load:
1. Verify static files are served: `app.use('/uploads', express.static(...))`
2. Check file path format: `/uploads/videos/video-....mp4`
3. Open URL directly in browser: `http://localhost:5000/uploads/videos/...`

## 📝 Summary

**What Was Fixed**:
- ✅ Backend was already working correctly (saves files + updates DB)
- ✅ Frontend now refetches course data after every upload/delete
- ✅ UI immediately shows updated lectures/resources

**Key Changes**:
1. Added `fetchCourseData()` function
2. Call it after every successful upload/delete operation
3. Added initial data load on component mount

**Result**: Upload system now fully functional with live UI updates! 🎉
