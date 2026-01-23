# 🧪 Course Builder - Testing Guide

## Prerequisites

- Both backend and frontend servers running
- Logged in as an instructor
- Test video file (any MP4 or MOV)
- Test PDF file (any PDF)

---

## 📋 Test Scenarios

## Test 1: Course Creation & Navigation to Builder

### Steps
1. Navigate to http://localhost:3000
2. Go to "Create Course" page
3. Fill in course details:
   - Title: "Test Course"
   - Description: "Test Description"
   - Category: "Technology"
   - Price: "99.99"
4. Click "Create Course"

### Expected Results
✅ Course is created in database
✅ Redirected to `/instructor/courses/[courseId]/builder`
✅ Course title displays at top of builder
✅ Builder has header with Back, Preview, and Publish buttons
✅ Left sidebar is empty (no sections yet)
✅ Right panel shows empty state message

### Verification
- Check browser URL changed to builder URL
- Check console for no errors
- Verify course appears in database
```bash
# Check MongoDB
db.courses.findOne({ title: "Test Course" })
# Should see sections: [], status: "draft"
```

---

## Test 2: Section Management

### Test 2a: Add Section

**Steps**
1. On Course Builder page, click "Add Section"
2. Verify new section appears

**Expected Results**
✅ New section added to sidebar
✅ Section title shows "Section 1" (or auto-incremented)
✅ Section has down arrow (expandable)
✅ Section has edit and delete buttons

**Verification**
```javascript
// In React DevTools
// Check that sections state updated
console.log(sections) // Should contain new section
```

### Test 2b: Edit Section

**Steps**
1. Click pencil (edit) icon on section
2. Change title to "Introduction"
3. Click checkmark to save

**Expected Results**
✅ Section title becomes editable (Input field appears)
✅ Checkmark and X buttons appear
✅ Clicking checkmark saves new title
✅ Section name updates immediately

### Test 2c: Delete Section

**Steps**
1. Click trash (delete) icon on section
2. Confirm deletion in dialog

**Expected Results**
✅ Confirmation dialog appears
✅ Section is removed from sidebar
✅ Any lectures in section are also removed
✅ Toast notification shows "Section deleted"

---

## Test 3: Lecture Management

### Test 3a: Add Lecture

**Steps**
1. Click "+ Add Lecture" under a section
2. Verify editor opens

**Expected Results**
✅ Lecture Editor panel appears on right
✅ Editor shows "Add New Lecture" title
✅ All input fields are empty
✅ File upload areas show upload prompts

### Test 3b: Enter Lecture Data

**Steps**
1. Enter lecture title: "Python Basics"
2. Enter lecture notes: "Introduction to Python fundamentals"
3. Check "Free Preview" checkbox
4. Enter duration: "10:30"

**Expected Results**
✅ All fields update as typed
✅ Checkbox toggles on/off
✅ Fields maintain their values

**Verification**
```javascript
// Check formData state
console.log(formData)
```

### Test 3c: Upload Video

**Steps**
1. Click video upload area
2. Select a video file (MP4 or MOV)

**Expected Results**
✅ File picker opens
✅ File is selected
✅ Video appears in upload box with filename
✅ Duration is auto-detected and populated
✅ Remove button appears

**File Size Validation**
```
1. Try uploading file > 500MB
   Expected: Error message "Video file size must be less than 500MB"

2. Try uploading non-video file (e.g., TXT)
   Expected: Error message "Please select a valid video file"
```

### Test 3d: Upload PDFs

**Steps**
1. Click "Add PDF Files" button
2. Select 1-3 PDF files

**Expected Results**
✅ File picker opens
✅ Multiple files can be selected
✅ All PDFs listed with remove buttons
✅ File names and sizes displayed

**File Size Validation**
```
1. Try uploading PDF > 50MB
   Expected: Error message "Each PDF file size must be less than 50MB"

2. Try uploading non-PDF file
   Expected: Error message "Please select only PDF files"
```

### Test 3e: Save Lecture

**Steps**
1. Fill in all lecture fields
2. Upload video and PDF (or leave empty)
3. Click "Save Lecture"

**Expected Results**
✅ Upload progress bar appears
✅ Progress updates from 0% to 100%
✅ After upload completes, editor closes
✅ Lecture appears in sidebar under section
✅ Toast shows "Lecture saved successfully!"
✅ Files accessible at `/uploads/videos/...` and `/uploads/pdfs/...`

**Verification**
```bash
# Check uploaded files
ls -la backend/uploads/videos/
ls -la backend/uploads/pdfs/

# Verify they're served
curl http://localhost:5000/uploads/videos/filename.mp4
curl http://localhost:5000/uploads/pdfs/filename.pdf
```

### Test 3f: Edit Existing Lecture

**Steps**
1. Click on lecture in sidebar
2. Modify title or description
3. Click "Save Lecture"

**Expected Results**
✅ Existing lecture loads in editor
✅ All fields pre-populated
✅ Existing files listed with remove buttons
✅ Changes saved on click
✅ Lecture updated in sidebar

### Test 3g: Delete Lecture

**Steps**
1. Select lecture in sidebar
2. Click trash icon
3. Confirm deletion

**Expected Results**
✅ Confirmation dialog appears
✅ Lecture removed from sidebar
✅ Editor closes
✅ Toast shows "Lecture deleted"

---

## Test 4: Data Persistence

### Test 4a: Refresh Page

**Steps**
1. Add several sections and lectures
2. Refresh the page (F5 or Cmd+R)
3. Wait for page to reload

**Expected Results**
✅ All sections and lectures reappear
✅ No data is lost
✅ Correct course loads

**Verification**
```bash
# Check MongoDB for sections
db.courses.findOne({_id: ObjectId("...")})
# Should see sections with lectures
```

### Test 4b: Navigate Away and Back

**Steps**
1. Create course with sections and lectures
2. Navigate to home page or another course
3. Go back to course builder

**Expected Results**
✅ All data preserved
✅ Same state as before leaving

---

## Test 5: Publish Workflow

### Test 5a: Cannot Publish Without Content

**Steps**
1. Create new course (no sections/lectures)
2. Click "Publish" button

**Expected Results**
✅ Error toast: "Please add at least one section"

**Steps**
1. Add section but no lectures
2. Click "Publish"

**Expected Results**
✅ Error toast: "Please add at least one lecture"

### Test 5b: Successful Publish

**Steps**
1. Add at least 1 section with 1 lecture
2. Click "Publish" button
3. Confirm action

**Expected Results**
✅ Upload progress shown
✅ Success toast: "Course published successfully!"
✅ Redirected to instructor dashboard
✅ Course status changed to "published"

**Verification**
```bash
# Check database
db.courses.findOne({_id: ObjectId("...")})
# Should see status: "published"
```

### Test 5c: Course Visibility After Publish

**Steps**
1. Publish course
2. Navigate to courses page
3. Search for published course

**Expected Results**
✅ Published course appears in course listings
✅ Non-enrolled students can view it
✅ Can enroll or view details

---

## Test 6: Preview Functionality

### Steps
1. Open course builder
2. Click "Eye" (Preview) button
3. Review course as student would see it

**Expected Results**
✅ Navigates to `/courses/[courseId]`
✅ Course displays in student view
✅ All sections and lectures visible
✅ Videos and PDFs accessible
✅ Can return to builder with back button/link

---

## Test 7: API Endpoint Testing

### Using Postman or cURL

#### Test 7a: Update Sections Endpoint

```bash
curl -X PUT http://localhost:5000/api/courses/{courseId}/sections \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "sections": [
      {
        "_id": "section-1",
        "title": "Introduction",
        "order": 0,
        "lectures": [
          {
            "_id": "lecture-1",
            "title": "Getting Started",
            "videoUrl": "/uploads/videos/...",
            "pdfUrls": [],
            "description": "Test lecture",
            "duration": "10:00",
            "isFreePreview": true,
            "order": 0,
            "createdAt": "2024-01-01T00:00:00Z"
          }
        ],
        "createdAt": "2024-01-01T00:00:00Z"
      }
    ]
  }'
```

**Expected Response**
```json
{
  "_id": "...",
  "title": "Test Course",
  "sections": [
    {
      "_id": "section-1",
      "title": "Introduction",
      "lectures": [...]
    }
  ],
  "status": "draft"
}
```

#### Test 7b: Update Status Endpoint

```bash
curl -X PUT http://localhost:5000/api/courses/{courseId}/status \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{"status": "published"}'
```

**Expected Response**
```json
{
  "message": "Course published successfully",
  "course": {
    "_id": "...",
    "status": "published"
  }
}
```

#### Test 7c: Upload Video Endpoint

```bash
curl -X POST http://localhost:5000/api/upload/video \
  -H "Authorization: Bearer {token}" \
  -F "video=@/path/to/video.mp4"
```

**Expected Response**
```json
{
  "message": "Video uploaded successfully",
  "url": "/uploads/videos/video-timestamp.mp4",
  "fileName": "video.mp4",
  "size": 52428800,
  "mimeType": "video/mp4"
}
```

#### Test 7d: Upload PDFs Endpoint

```bash
curl -X POST http://localhost:5000/api/upload/pdfs \
  -H "Authorization: Bearer {token}" \
  -F "pdfs=@/path/to/doc1.pdf" \
  -F "pdfs=@/path/to/doc2.pdf"
```

**Expected Response**
```json
{
  "message": "2 PDF(s) uploaded successfully",
  "files": [
    {
      "url": "/uploads/pdfs/doc1-timestamp.pdf",
      "title": "doc1",
      "fileName": "doc1.pdf",
      "size": 1048576
    },
    {
      "url": "/uploads/pdfs/doc2-timestamp.pdf",
      "title": "doc2",
      "fileName": "doc2.pdf",
      "size": 2097152
    }
  ]
}
```

#### Test 7e: Delete File Endpoint

```bash
curl -X DELETE http://localhost:5000/api/upload/videos/video-timestamp.mp4 \
  -H "Authorization: Bearer {token}"
```

**Expected Response**
```json
{
  "message": "File deleted successfully"
}
```

---

## Test 8: Error Handling

### Test 8a: Missing Required Fields

**Steps**
1. Try to save lecture without title

**Expected Results**
✅ Error toast: "Please enter a lecture title"
✅ Lecture not saved
✅ Form remains open

### Test 8b: Network Errors

**Steps**
1. Stop backend server
2. Try to add section or save lecture

**Expected Results**
✅ Error message displayed
✅ User can retry

### Test 8c: Invalid File Types

**Steps**
1. Try to upload TXT file as video
2. Try to upload DOC file as PDF

**Expected Results**
✅ Error toasts displayed
✅ Files not uploaded
✅ Can retry with correct file types

### Test 8d: File Too Large

**Steps**
1. Create dummy file > 500MB
2. Try to upload as video
3. Create PDF > 50MB
4. Try to upload as PDF

**Expected Results**
✅ Appropriate error messages
✅ Files rejected before upload
✅ Can upload smaller files

---

## Test 9: UI/UX Testing

### Test 9a: Responsive Layout

**Steps**
1. Open course builder on desktop
2. Resize browser to tablet width
3. Resize to mobile width

**Expected Results**
✅ Layout adjusts gracefully
✅ Sidebar may stack or collapse
✅ Editor remains usable
✅ No horizontal scrolling on mobile

### Test 9b: Loading States

**Steps**
1. Watch page while course loads
2. Watch while uploading files
3. Watch while publishing

**Expected Results**
✅ Loading spinner appears during long operations
✅ Buttons disabled during uploads
✅ Progress bar visible
✅ Clear indication of state

### Test 9c: Keyboard Navigation

**Steps**
1. Use Tab to navigate between fields
2. Use Shift+Tab to go back
3. Use Enter to submit forms

**Expected Results**
✅ All interactive elements reachable
✅ Focus indicators visible
✅ Forms submittable via keyboard

---

## Test 10: Browser Compatibility

### Test Environments
- [ ] Chrome latest
- [ ] Firefox latest
- [ ] Safari latest
- [ ] Edge latest

### For Each Browser
1. Repeat core workflow (create course, add content, publish)
2. Check console for errors
3. Verify file uploads work
4. Verify videos play

**Expected Results**
✅ All functionality works in all modern browsers
✅ No console errors
✅ Videos play correctly

---

## 🐛 Bug Report Template

When you find an issue:

```
**Title**: Descriptive title

**Steps to Reproduce**:
1. ...
2. ...
3. ...

**Expected Result**:
...

**Actual Result**:
...

**Environment**:
- Browser: Chrome 120
- OS: Windows 11
- Backend: Running on localhost:5000
- Frontend: Running on localhost:3000

**Screenshots/Logs**:
[Paste console errors or screenshots]

**Severity**: 
- [ ] Critical (app broken)
- [ ] High (feature broken)
- [ ] Medium (partially works)
- [ ] Low (cosmetic)
```

---

## ✅ Test Completion Checklist

After running all tests, mark completion:

- [ ] Test 1: Course Creation & Navigation ✅
- [ ] Test 2: Section Management ✅
- [ ] Test 3: Lecture Management ✅
- [ ] Test 4: Data Persistence ✅
- [ ] Test 5: Publish Workflow ✅
- [ ] Test 6: Preview Functionality ✅
- [ ] Test 7: API Endpoints ✅
- [ ] Test 8: Error Handling ✅
- [ ] Test 9: UI/UX Testing ✅
- [ ] Test 10: Browser Compatibility ✅

---

## 📊 Test Results Summary

| Test Case | Status | Notes |
|-----------|--------|-------|
| Course Creation | ⏳ TODO | |
| Section CRUD | ⏳ TODO | |
| Lecture CRUD | ⏳ TODO | |
| File Upload | ⏳ TODO | |
| Data Persistence | ⏳ TODO | |
| Publish | ⏳ TODO | |
| Preview | ⏳ TODO | |
| API Endpoints | ⏳ TODO | |
| Error Handling | ⏳ TODO | |
| UI/UX | ⏳ TODO | |

---

## 📞 Test Support

If tests fail:
1. Check backend logs: `node server.js` output
2. Check frontend logs: Browser DevTools Console
3. Check MongoDB logs
4. Check uploaded files: `ls -la backend/uploads/`
5. Review error messages carefully
6. Check Network tab in DevTools for API responses

---

**Testing Status**: Ready to begin! 🚀

