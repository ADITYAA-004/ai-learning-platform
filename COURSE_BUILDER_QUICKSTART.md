# 🚀 Course Builder - Quick Start Guide

## ⚡ 30-Second Setup

### Terminal 1: Start Backend
```bash
cd backend
node server.js
# ✅ Server running on http://localhost:5000
```

### Terminal 2: Start Frontend
```bash
cd v0-ai-learning-platform
npm run dev
# ✅ App running on http://localhost:3000
```

## 🎯 5-Minute First Course

### Step 1: Create Course (1 min)
1. Open http://localhost:3000
2. Login as instructor
3. Click "Create Course"
4. Fill in:
   - **Title**: "Python Basics"
   - **Description**: "Learn Python fundamentals"
   - **Category**: "Programming"
   - **Price**: "29.99"
5. Click "Create Course"

### Step 2: Add Section (1 min)
1. You're now in Course Builder
2. Click "Add Section"
3. Rename to "Getting Started"
4. Click pencil to edit name

### Step 3: Add Lecture (2 min)
1. Click "+ Add Lecture" under the section
2. Enter title: "What is Python?"
3. Upload a video (optional - just for demo):
   - Click video upload area
   - Select any MP4 file
4. Upload PDF notes (optional):
   - Click "Add PDF Files"
   - Select a PDF file
5. Add description: "Introduction to Python..."
6. Click "Save Lecture"

### Step 4: Publish Course (1 min)
1. Click "Publish" button at top
2. Confirm publication
3. ✅ Your course is live!

## 📁 File Uploads

**Where files are stored:**
```
backend/
└── uploads/
    ├── videos/     (MP4, MOV, AVI, etc.)
    └── pdfs/       (PDF documents)
```

**How to access:**
```
Videos: http://localhost:5000/uploads/videos/filename.mp4
PDFs:   http://localhost:5000/uploads/pdfs/filename.pdf
```

## 🎨 UI Overview

```
┌─────────────────────────────────────┐
│ ← Back │ Course Title │ 👁️ Preview  │ Publish
├──────────────────────────────────────┤
│             │                        │
│ Sections    │   Lecture Editor       │
│  ├─ Section 1                        │
│  │  ├─ Lecture 1 ← Selected         │
│  │  └─ + Add Lecture                │
│  └─ + Add Section                    │
│                                       │
│             │  Title: ___________   │
│             │  Video: [Upload]     │
│             │  PDFs:  [Upload]     │
│             │  Notes: _________    │
│             │  [Save]  [Cancel]    │
└──────────────────────────────────────┘
```

## 📊 Data Flow

```
Frontend                          Backend                    Storage
─────────────────────────────────────────────────────────────────
Save Lecture
  ├─ Upload Video ──────────────> PUT /upload/video ──────> /uploads/videos/
  ├─ Upload PDFs ───────────────> POST /upload/pdfs ──────> /uploads/pdfs/
  └─ Save Structure ────────────> PUT /courses/:id/sections > MongoDB

Publish Course
  └─ Update Status ─────────────> PUT /courses/:id/status ──> MongoDB
```

## 🔑 Key Features

| Feature | Status | Notes |
|---------|--------|-------|
| Sections Management | ✅ Done | Create, edit, delete sections |
| Lecture Editor | ✅ Done | Full featured editor |
| Video Upload | ✅ Done | MP4, MOV, AVI (max 500MB) |
| PDF Upload | ✅ Done | Multiple PDFs per lecture (max 50MB each) |
| Auto-detect Duration | ✅ Done | Automatically detects video length |
| Rich Notes | ✅ Done | Add detailed lecture notes |
| Draft/Publish | ✅ Done | Save as draft or publish |
| File Storage | ✅ Done | Local file system storage |
| Progress Tracking | ✅ Done | Upload progress bar shown |

## 🚫 Common Issues & Fixes

### "Cannot GET /api/courses/..."
**Fix**: Ensure backend is running on port 5000
```bash
cd backend && node server.js
```

### "No file uploaded"
**Fix**: Make sure file is selected before clicking upload
- Video: must be video format (MP4, MOV, AVI)
- PDF: must be actual PDF file

### "File size too large"
**Fix**: 
- Video: max 500MB
- PDF: max 50MB each
Try compressing files or using smaller files

### "Frontend not connecting to backend"
**Fix**: Check `.env.local` in v0-ai-learning-platform:
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### Course shows as "Draft"
**Fix**: Click "Publish" button and confirm. Status should change to "Published"

## 📱 What's Next?

After your first course works:

1. **Add More Content**
   - More sections and lectures
   - Different file types
   - Different course categories

2. **Test Student View**
   - Click "Preview" to see as student
   - Verify all content loads
   - Check video playback

3. **Enhance Features** (Optional)
   - Add drag & drop reordering
   - Enable auto-save drafts
   - Add rich text editor
   - Implement bulk uploads

## 💡 Pro Tips

1. **Auto-Save**: Save frequently during editing
2. **File Naming**: Use clear names for videos and PDFs
3. **Sections**: Organize content logically
4. **Free Preview**: Mark 1-2 lectures as free to attract students
5. **Descriptions**: Add detailed notes to help students learn

## 🆘 Need Help?

**Check logs:**
- Browser: Open DevTools (F12) → Console tab
- Backend: Look at terminal output

**API Documentation:**
- See `COURSE_BUILDER_SETUP.md` for full API reference

**File Locations:**
- Backend routes: `backend/routes/courseRoutes.js`, `backend/routes/uploadRoutes.js`
- Frontend components: `v0-ai-learning-platform/components/course-builder/`
- Database model: `backend/models/Course.js`

---

**Ready to create your first course? Start with Step 1 above!** 🎓

