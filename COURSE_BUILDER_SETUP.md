# Course Builder Setup & API Documentation

## Overview

Your course builder is now fully implemented with:
- ✅ Database schema supporting sections and lectures
- ✅ Frontend UI with curriculum sidebar and lecture editor
- ✅ Video and PDF file upload endpoints
- ✅ API methods for saving course structure
- ✅ Backend routes for course builder operations

## Getting Started

### 1. Start Backend Server

```bash
cd backend
npm install  # If needed
node server.js
# Or use: npm start
```

Backend runs on `http://localhost:5000`

### 2. Start Frontend Server

```bash
cd v0-ai-learning-platform
npm install  # If needed
npm run dev
```

Frontend runs on `http://localhost:3000`

## How to Use Course Builder

### Creating a Course

1. **Navigate to Create Course Page**
   - URL: `/create-course`
   - Fill in course title, description, category, price
   - Click "Create Course"

2. **You're redirected to Course Builder**
   - URL: `/instructor/courses/[courseId]/builder`

### Building Your Course

#### Left Sidebar (Curriculum)
- **Add Section**: Click "Add Section" button to create a new section
- **Edit Section**: Click the pencil icon to edit section title
- **Delete Section**: Click the trash icon to delete (with confirmation)
- **Add Lecture**: Click "+ Add Lecture" under each section

#### Main Panel (Lecture Editor)
When you click "Add Lecture" or select an existing lecture:

1. **Enter Lecture Title** (required)
   ```
   e.g., "Introduction to Variables"
   ```

2. **Upload Video** (optional)
   - Click "Click to upload" or drag & drop
   - Supported: MP4, MOV, AVI, etc.
   - Max size: 500MB
   - Duration is auto-detected

3. **Add PDF Resources** (multiple, optional)
   - Click "Add PDF Files" to select multiple PDFs
   - Supported: PDF only
   - Max size: 50MB each
   - Can add multiple PDFs per lecture

4. **Add Lecture Notes**
   - Write detailed notes, key points, or additional information

5. **Set Duration & Free Preview**
   - Duration: Auto-detected from video, or manually enter (MM:SS format)
   - Free Preview: Check to make this lecture visible to non-enrolled students

6. **Save Lecture**
   - Click "Save Lecture" to save and upload files
   - Progress bar shows upload status

#### Publishing Your Course

1. **Ensure Course has Content**
   - At least 1 section required
   - At least 1 lecture required

2. **Click "Publish" Button**
   - All data is validated
   - Course status changes to "published"
   - Course becomes visible to students

3. **Preview Course**
   - Click "Eye" icon to preview as students will see it

## API Endpoints

### Course Builder APIs

#### Update Sections
```
PUT /api/courses/:courseId/sections
Authorization: Bearer {token}
Body: {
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
          "pdfUrls": [
            {
              "url": "/uploads/pdfs/...",
              "title": "Notes",
              "fileName": "notes.pdf"
            }
          ],
          "description": "Lecture notes...",
          "duration": "15:30",
          "isFreePreview": true,
          "order": 0,
          "createdAt": "2024-01-01T00:00:00Z"
        }
      ]
    }
  ]
}
```

#### Update Course Status
```
PUT /api/courses/:courseId/status
Authorization: Bearer {token}
Body: {
  "status": "draft" | "published"
}
```

### File Upload APIs

#### Upload Video
```
POST /api/upload/video
Authorization: Bearer {token}
Content-Type: multipart/form-data
Field: "video" (single file)

Response: {
  "message": "Video uploaded successfully",
  "url": "/uploads/videos/video-name-timestamp.mp4",
  "fileName": "video-name.mp4",
  "size": 52428800,
  "mimeType": "video/mp4"
}
```

#### Upload PDFs
```
POST /api/upload/pdfs
Authorization: Bearer {token}
Content-Type: multipart/form-data
Field: "pdfs" (multiple files, max 10)

Response: {
  "message": "3 PDF(s) uploaded successfully",
  "files": [
    {
      "url": "/uploads/pdfs/doc1-timestamp.pdf",
      "title": "doc1",
      "fileName": "doc1.pdf",
      "size": 1048576
    },
    ...
  ]
}
```

#### Delete File
```
DELETE /api/upload/:type/:filename
Authorization: Bearer {token}
Parameter: type = "videos" | "pdfs"

Response: {
  "message": "File deleted successfully"
}
```

## Frontend Components

### Course Builder Page
**Location**: `app/(dashboard)/instructor/courses/[courseId]/builder/page.tsx`

**Features**:
- Loads course data on mount
- Manages sections and lectures state
- Handles save, publish, and preview actions
- Integrates CurriculumSidebar and LectureEditor

### Curriculum Sidebar
**Location**: `components/course-builder/curriculum-sidebar.tsx`

**Props**:
```typescript
interface CurriculumSidebarProps {
  sections: Section[]
  selectedLecture: { sectionId: string; lectureId: string | null } | null
  onAddLecture: (sectionId: string) => void
  onSelectLecture: (sectionId: string, lectureId: string) => void
  onUpdateSection: (sectionId: string, updates: Partial<Section>) => void
  onDeleteSection: (sectionId: string) => void
  onDeleteLecture: (sectionId: string, lectureId: string) => void
}
```

### Lecture Editor
**Location**: `components/course-builder/lecture-editor.tsx`

**Props**:
```typescript
interface LectureEditorProps {
  courseId: string
  sectionId: string
  lectureId: string | null
  lecture?: Lecture
  onSave: (sectionId: string, lecture: Lecture) => void
  onCancel: () => void
}
```

**Features**:
- Video upload with progress tracking
- Multiple PDF upload support
- Rich text editor for notes
- Auto-detect video duration
- File validation (type and size)

## Type Definitions

**Location**: `types/course-builder.ts`

```typescript
interface Lecture {
  _id: string
  title: string
  videoUrl: string
  pdfUrls: Array<{
    url: string
    title: string
    fileName: string
  }>
  description: string
  duration: string // MM:SS format
  isFreePreview: boolean
  order: number
  createdAt: string
}

interface Section {
  _id: string
  title: string
  order: number
  lectures: Lecture[]
  createdAt: string
}

interface Course {
  _id: string
  title: string
  description: string
  category: string
  price: number
  sections: Section[]
  status: 'draft' | 'published'
  instructor: string
  thumbnail?: string
  createdAt: string
}
```

## Database Schema

**Location**: `backend/models/Course.js`

```javascript
// New schemas added to Course model:

const SectionLectureSchema = new Schema({
  title: String,
  videoUrl: String,
  pdfUrls: [{
    url: String,
    title: String,
    fileName: String
  }],
  description: String,
  duration: String,
  isFreePreview: Boolean,
  order: Number,
  createdAt: { type: Date, default: Date.now }
})

const SectionSchema = new Schema({
  title: String,
  order: Number,
  lectures: [SectionLectureSchema],
  createdAt: { type: Date, default: Date.now }
})

// Main Course schema includes:
status: {
  type: String,
  enum: ['draft', 'published'],
  default: 'draft'
}
sections: [SectionSchema]
```

## File Storage

**Location**: `backend/uploads/`

Files are organized by type:
```
uploads/
├── videos/
│   └── video-name-timestamp.mp4
└── pdfs/
    ├── doc1-timestamp.pdf
    └── doc2-timestamp.pdf
```

**Serving Files**: Static files from `/uploads` directory are served via Express:
```javascript
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
```

Files are accessible at: `http://localhost:5000/uploads/videos/...`

## API Client Methods

**Location**: `lib/api.ts`

```typescript
// Course Builder APIs
coursesApi.updateSections(courseId, sections)
coursesApi.updateStatus(courseId, status)

// File Upload APIs
uploadApi.video(file, onProgress)
uploadApi.pdfs(files, onProgress)
uploadApi.deleteFile(type, filename)
```

## Error Handling

### Common Issues

**"Video file size must be less than 500MB"**
- Ensure video file is under 500MB
- Try compressing video using tools like HandBrake

**"Please select only PDF files"**
- Make sure all files are PDFs
- Check file extensions

**"Please add at least one section before publishing"**
- Create at least one section
- Click "Add Section" in the curriculum sidebar

**"Please add at least one lecture before publishing"**
- Add at least one lecture to a section
- Click "+ Add Lecture" in the sidebar

**Upload fails**
- Check backend server is running on port 5000
- Verify file sizes are within limits
- Check network connectivity

## Next Steps / Enhancements

### Drag & Drop Reordering
```bash
npm install react-beautiful-dnd @types/react-beautiful-dnd
```

### Rich Text Editor
```bash
npm install @tiptap/react @tiptap/starter-kit
```

### Auto-Save
- Implement debounced save to backend
- Show "Saving..." indicator
- Save every 30 seconds

### Live Preview
- Implement preview mode at `/courses/[courseId]?preview=true`
- Show course as students will see it

### Bulk Upload
- Support uploading multiple files at once
- Batch video/PDF uploads

### Content Management
- Reorder sections and lectures with drag & drop
- Duplicate sections or lectures
- Import content from other courses

## Troubleshooting

### Backend Issues

**MongoDB connection failed**
- Ensure MongoDB is running
- Check MONGO_URI in .env file
- Verify .env file exists in backend directory

**Port 5000 already in use**
```bash
# Kill process on port 5000
lsof -i :5000
kill -9 <PID>
```

### Frontend Issues

**NEXT_PUBLIC_API_URL not set**
- Create `.env.local` file in `v0-ai-learning-platform` directory
- Add: `NEXT_PUBLIC_API_URL=http://localhost:5000/api`
- Restart frontend server

**Files upload but URL is broken**
- Ensure backend is serving static files from `/uploads`
- Check URL format: `http://localhost:5000/uploads/videos/...`
- Verify files actually exist in `backend/uploads/` directory

## Support

For issues or questions:
1. Check console logs (browser DevTools and terminal)
2. Review API responses in Network tab
3. Verify file permissions on backend
4. Check MongoDB connection status

