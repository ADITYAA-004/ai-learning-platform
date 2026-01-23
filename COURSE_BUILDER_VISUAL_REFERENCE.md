# 📊 Course Builder - Visual Reference Guide

## UI Layout Overview

### Course Builder Page

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│ ← Back │ Course Title: "Python Basics" │ Draft  │  👁️ Preview  │  📤 Publish   │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│ ┌──────────────────────────┐  ┌─────────────────────────────────────────────┐   │
│ │   CURRICULUM SIDEBAR     │  │         LECTURE EDITOR PANEL               │   │
│ ├──────────────────────────┤  ├─────────────────────────────────────────────┤   │
│ │ + Add Section            │  │                                             │   │
│ │                          │  │ ⬜ Add New Lecture                          │   │
│ │ ▼ Section 1              │  │                                             │   │
│ │  ├─ ✎ Edit  ✗ Delete    │  │ Title:                                      │   │
│ │  │                       │  │ [___________________________]               │   │
│ │  ├─ 🎬 Lecture 1 ← SELECTED                                             │   │
│ │  │  └─ ✎ Edit  ✗ Delete │  │ Video Upload:                               │   │
│ │  ├─ 🎬 Lecture 2        │  │ ┌─────────────────────────────┐             │   │
│ │  │  └─ ✎ Edit  ✗ Delete │  │ │ Click to upload or          │             │   │
│ │  └─ ➕ Add Lecture      │  │ │ Drag & Drop                 │             │   │
│ │                          │  │ └─────────────────────────────┘             │   │
│ │ ▶ Section 2              │  │                                             │   │
│ │  ├─ 🎬 Lecture 3        │  │ PDF Resources:                              │   │
│ │  └─ ➕ Add Lecture      │  │ ➕ Add PDF Files                             │   │
│ │                          │  │                                             │   │
│ │                          │  │ Notes:                                      │   │
│ │                          │  │ [_____________________]                     │   │
│ │                          │  │ [_____________________]                     │   │
│ │                          │  │ [_____________________]                     │   │
│ │                          │  │                                             │   │
│ │                          │  │ Duration: [10:30]  ☐ Free Preview          │   │
│ │                          │  │                                             │   │
│ │                          │  │ [Cancel]  [Save Lecture]                    │   │
│ └──────────────────────────┘  └─────────────────────────────────────────────┘   │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## Sidebar Components

### Section Card (Collapsed)
```
┌─────────────────────────────┐
│ ▶ Section 1                 │
│ ⚙️  ✎ Edit  ✗ Delete       │
└─────────────────────────────┘
```

### Section Card (Expanded)
```
┌─────────────────────────────┐
│ ▼ Section 1                 │
│ ⚙️  ✎ Edit  ✗ Delete       │
├─────────────────────────────┤
│ 🎬 Lecture 1 (3 mins)       │
│ 🎬 Lecture 2 (8 mins)       │
│ 🎬 Lecture 3 (5 mins)       │
│ ➕ Add Lecture              │
└─────────────────────────────┘
```

### Section Title Edit Mode
```
┌─────────────────────────────┐
│ [Python Basics____] ✓ ✗    │
│ ⚙️  ✎ Edit  ✗ Delete       │
└─────────────────────────────┘
```

### Lecture Item (Not Selected)
```
┌─────────────────────────────┐
│ 🎬 Lecture 1 (3 mins)       │
│    ✎ Edit  ✗ Delete        │
└─────────────────────────────┘
```

### Lecture Item (Selected)
```
┌─────────────────────────────┐
│ 🎬 Lecture 1 (3 mins) ← ← ← │ (Highlighted with border)
│    ✎ Edit  ✗ Delete        │
└─────────────────────────────┘
```

---

## Editor Panel States

### Empty State
```
┌─────────────────────────────────────────┐
│                                         │
│     Select a lecture or               │
│     create a new one                  │
│                                         │
│     [+ Add Lecture in a section]       │
│                                         │
└─────────────────────────────────────────┘
```

### New Lecture Form
```
┌─────────────────────────────────────────┐
│ ⬜ Add New Lecture                      │
│                                         │
│ Title: [____________________]          │
│                                         │
│ Video Upload:                          │
│ ┌──────────────────────────┐           │
│ │ 📁 Click to upload       │           │
│ └──────────────────────────┘           │
│                                         │
│ PDFs:                                  │
│ [+ Add PDF Files]                      │
│                                         │
│ Notes:                                 │
│ [_____________________]                │
│ [_____________________]                │
│                                         │
│ Duration: [MM:SS]  ☐ Free Preview     │
│                                         │
│ [Cancel]  [Save]                       │
└─────────────────────────────────────────┘
```

### Video Uploaded State
```
┌─────────────────────────────────────────┐
│ Video Upload:                          │
│ ┌──────────────────────────┐           │
│ │ 🎬 lecture-video.mp4    │           │
│ │    52.4 MB              │      [✕]  │
│ └──────────────────────────┘           │
└─────────────────────────────────────────┘
```

### Multiple PDFs Uploaded
```
┌─────────────────────────────────────────┐
│ PDFs:                                  │
│ ┌──────────────────────────┐           │
│ │ 📄 Chapter 1.pdf        │      [✕]  │
│ │    2.4 MB               │           │
│ └──────────────────────────┘           │
│ ┌──────────────────────────┐           │
│ │ 📄 Chapter 2.pdf        │      [✕]  │
│ │    3.1 MB               │           │
│ └──────────────────────────┘           │
│ [+ Add More PDF Files]                 │
└─────────────────────────────────────────┘
```

### Upload Progress
```
┌─────────────────────────────────────────┐
│ Uploading...          35%               │
│ ├──────────────────┤ 35% uploaded       │
└─────────────────────────────────────────┘
```

### Saving State
```
┌─────────────────────────────────────────┐
│ [⏳ Uploading...]  [Cancel]             │
└─────────────────────────────────────────┘
```

---

## Data Structure

### Course Structure
```
Course {
  _id: "course-123",
  title: "Python Basics",
  description: "...",
  category: "Programming",
  price: 99.99,
  status: "draft" | "published",
  sections: [
    {
      _id: "section-1",
      title: "Getting Started",
      order: 0,
      lectures: [
        {
          _id: "lecture-1",
          title: "Introduction",
          videoUrl: "/uploads/videos/intro.mp4",
          pdfUrls: [
            {
              url: "/uploads/pdfs/notes.pdf",
              title: "Notes",
              fileName: "notes.pdf"
            }
          ],
          description: "Welcome to Python!",
          duration: "10:30",
          isFreePreview: true,
          order: 0,
          createdAt: "2024-01-01T00:00:00Z"
        }
      ],
      createdAt: "2024-01-01T00:00:00Z"
    }
  ],
  createdAt: "2024-01-01T00:00:00Z"
}
```

---

## User Flows

### Create Course Flow
```
User
  ↓
Click "Create Course"
  ↓
Fill Form (title, description, category, price)
  ↓
Click "Create"
  ↓
Course created in DB
  ↓
Redirect to Builder → /instructor/courses/[id]/builder
  ↓
Course Builder Page Opens
```

### Add Section Flow
```
User on Builder Page
  ↓
Click "Add Section"
  ↓
New section added to state
  ↓
Section appears in sidebar
  ↓
Can edit, delete, or add lectures
```

### Add Lecture Flow
```
User clicks "Add Lecture" in Section
  ↓
Editor panel opens with empty form
  ↓
User fills in lecture data
  ↓
User uploads video (optional)
  ↓
User uploads PDFs (optional)
  ↓
Click "Save Lecture"
  ↓
Files uploaded to server
  ↓
Lecture saved to sections state
  ↓
Lecture appears in sidebar
  ↓
Editor closes
```

### Publish Flow
```
User clicks "Publish"
  ↓
Validate: Has sections?
  ├─ No: Show error "Add at least one section"
  └─ Yes: Continue
  ↓
Validate: Each section has lectures?
  ├─ No: Show error "Add at least one lecture"
  └─ Yes: Continue
  ↓
coursesApi.updateSections() → Backend saves all sections
  ↓
coursesApi.updateStatus('published') → Backend updates status
  ↓
Both succeed?
  ├─ No: Show error with details
  └─ Yes: Show success and redirect to dashboard
```

### File Upload Flow (Video)
```
User selects video file
  ↓
Validate file type
  ├─ Invalid: Show error "Please select a valid video file"
  └─ Valid: Continue
  ↓
Validate file size (max 500MB)
  ├─ Too large: Show error "Video file size must be less than 500MB"
  └─ OK: Continue
  ↓
Create FormData with file
  ↓
uploadApi.video(file, onProgress)
  ├─ XHR POST to /api/upload/video
  ├─ Show progress: 0% → 100%
  └─ Return: { url, fileName, size }
  ↓
Store URL in lecture data
  ↓
Show in editor with remove button
```

---

## Component Interactions

### Course Builder ↔ Curriculum Sidebar
```
Course Builder (Parent)
  │
  ├─ State: sections[], selectedLecture
  │
  ├─ Props → Sidebar:
  │  ├─ sections
  │  ├─ selectedLecture
  │  └─ Event handlers
  │
  └─ Sidebar Events ← 
     ├─ onAddLecture
     ├─ onSelectLecture
     ├─ onUpdateSection
     ├─ onDeleteSection
     └─ onDeleteLecture
```

### Course Builder ↔ Lecture Editor
```
Course Builder (Parent)
  │
  ├─ State: selectedLecture
  │
  ├─ Props → Editor:
  │  ├─ courseId
  │  ├─ sectionId
  │  ├─ lectureId
  │  ├─ lecture (if editing)
  │  └─ Event handlers
  │
  └─ Editor Events ← 
     ├─ onSave (with lecture data)
     └─ onCancel
```

### Lecture Editor ↔ Upload API
```
Lecture Editor
  │
  ├─ Select Video
  │  └─ uploadApi.video(file, onProgress)
  │     └─ Backend /api/upload/video
  │        └─ Save to uploads/videos/
  │           └─ Return URL
  │
  └─ Select PDFs
     └─ uploadApi.pdfs(files, onProgress)
        └─ Backend /api/upload/pdfs
           └─ Save to uploads/pdfs/
              └─ Return URLs
```

---

## State Management Flow

### Initial Load
```
useEffect → coursesApi.getById()
  ↓
Response with course data
  ↓
setCourse(courseData)
setSections(courseData.sections || [])
  ↓
Re-render with sections
```

### Add Section
```
User clicks "Add Section"
  ↓
handleAddSection()
  ↓
Create new Section object
  ↓
setSections([...sections, newSection])
  ↓
Re-render Sidebar with new section
```

### Save Lecture
```
User clicks "Save Lecture"
  ↓
handleSaveLecture(sectionId, lectureData)
  ↓
setSections(sections.map(...))
  ├─ Find section by sectionId
  ├─ Add or update lecture in that section
  └─ Return updated sections
  ↓
Re-render Sidebar with updated lecture
  ↓
Close editor panel
  ↓
Show success toast
```

### Publish Course
```
User clicks "Publish"
  ↓
Validation checks
  ↓
coursesApi.updateSections(courseId, sections)
  │ ↓ Backend saves sections to DB
  │ ↓ Returns updated course
  │ └─ Success? Continue
  │
coursesApi.updateStatus(courseId, 'published')
  │ ↓ Backend updates status in DB
  │ ↓ Returns success message
  │ └─ Success? Continue
  │
Redirect to dashboard
  ↓
Show success toast
```

---

## API Request/Response Examples

### Save Sections
```
REQUEST:
PUT /api/courses/123/sections
Authorization: Bearer token
Content-Type: application/json

{
  "sections": [
    {
      "_id": "section-1",
      "title": "Introduction",
      "order": 0,
      "lectures": [
        {
          "_id": "lecture-1",
          "title": "Getting Started",
          "videoUrl": "/uploads/videos/intro.mp4",
          "pdfUrls": [...],
          "description": "...",
          "duration": "10:30",
          "isFreePreview": true,
          "order": 0,
          "createdAt": "2024-01-01T00:00:00Z"
        }
      ]
    }
  ]
}

RESPONSE:
{
  "_id": "course-123",
  "title": "Python Basics",
  "sections": [...],
  "status": "draft"
}
```

### Upload Video
```
REQUEST:
POST /api/upload/video
Authorization: Bearer token
Content-Type: multipart/form-data

Form Data:
  video: [File object]

RESPONSE:
{
  "message": "Video uploaded successfully",
  "url": "/uploads/videos/video-timestamp.mp4",
  "fileName": "intro.mp4",
  "size": 52428800,
  "mimeType": "video/mp4"
}
```

### Publish Course
```
REQUEST:
PUT /api/courses/123/status
Authorization: Bearer token
Content-Type: application/json

{
  "status": "published"
}

RESPONSE:
{
  "message": "Course published successfully",
  "course": {
    "_id": "course-123",
    "status": "published"
  }
}
```

---

## Error States

### Validation Errors
```
❌ "Please enter a lecture title"
   └─ When: Save without title

❌ "Please select a valid video file"
   └─ When: Upload non-video file

❌ "Video file size must be less than 500MB"
   └─ When: Upload video > 500MB

❌ "Please add at least one section before publishing"
   └─ When: Publish with no sections

❌ "Please add at least one lecture before publishing"
   └─ When: Publish section with no lectures
```

### Network Errors
```
❌ "Failed to save lecture: Network Error"
   └─ When: Backend unreachable

❌ "Failed to update status: Server Error"
   └─ When: Backend returns 500
```

### File Errors
```
❌ "Upload failed"
   └─ When: File upload interrupted

❌ "No file uploaded"
   └─ When: Form submitted without files
```

---

## Color Scheme & Icons

### Icons Used
- ▶️ Chevron Right (collapsed)
- ▼ Chevron Down (expanded)
- 🎬 Video/Lecture icon
- 📄 PDF/Document icon
- 📁 Folder/Upload icon
- ✎ Edit/Pencil icon
- ✓ Check/Checkmark icon
- ✕ X/Delete icon
- ➕ Plus/Add icon
- ⚙️ Grip/Drag icon
- 👁️ Eye/Preview icon
- 📤 Upload/Publish icon
- ⏳ Loader/Spinner icon

### Colors
- **Primary**: Blue (buttons, highlights)
- **Success**: Green (saved, published)
- **Error**: Red (errors, delete)
- **Muted**: Gray (disabled, placeholders)
- **Border**: Light gray (separators, inputs)

---

## Keyboard Shortcuts (Future)

```
Cmd/Ctrl + S       → Save lecture
Cmd/Ctrl + Enter   → Publish course
Cmd/Ctrl + K       → Quick search lecture
Escape             → Close editor
Tab                → Navigate between fields
Shift + Tab        → Navigate backwards
Enter              → Submit form
```

---

## Responsive Breakpoints

### Desktop (1024px+)
```
├─ Sidebar (w-80, fixed)
└─ Editor (flex-1, scrollable)
```

### Tablet (768px - 1023px)
```
├─ Sidebar (w-64, collapsible)
└─ Editor (flex-1, scrollable)
```

### Mobile (< 768px)
```
├─ Sidebar (full width, collapsible)
└─ Editor (full width when open)
```

---

This visual reference guide helps you understand the course builder's layout, interactions, and flows at a glance!

