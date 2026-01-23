# Architecture & Data Flow Diagrams

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     Ed-Tech Platform                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │              Student Course Page                         │  │
│  │  (app/(dashboard)/student/course/[courseId]/page.tsx)    │  │
│  └─────────────────┬─────────────────────────────────────────┘  │
│                    │                                              │
│          ┌─────────┴──────────┐                                  │
│          │                    │                                  │
│          ▼                    ▼                                  │
│  ┌──────────────────┐  ┌────────────────────┐                  │
│  │ LecturePlayer    │  │  Lecture List      │                  │
│  │ Component        │  │  + Progress        │                  │
│  │                  │  │  + Selection       │                  │
│  │ ┌──────────────┐ │  └────────────────────┘                  │
│  │ │ YouTube      │ │                                          │
│  │ │ iframe       │ │                                          │
│  │ └──────────────┘ │                                          │
│  │ ┌──────────────┐ │                                          │
│  │ │ HTML5 video  │ │                                          │
│  │ │ + progress   │ │                                          │
│  │ │ tracking     │ │                                          │
│  │ └──────────────┘ │                                          │
│  └────────┬─────────┘                                           │
│           │                                                     │
│  ┌────────┴──────────────────────────────────┐                │
│  │                                            │                │
│  ▼                                            ▼                │
│  lib/video-helpers.ts              lib/api.ts                 │
│  - isYouTubeUrl()                  - progressApi              │
│  - getYouTubeVideoId()             - markLectureComplete()    │
│  - getVideoSourceType()            - getCourseLectureProgress()
│                                                                │
│                          │                                     │
│                          │ API Calls                           │
│                          ▼                                     │
│  ┌────────────────────────────────────────────────────────┐  │
│  │              Backend (Node.js/Express)                │  │
│  │                                                        │  │
│  │  POST /api/progress/lecture/mark                      │  │
│  │  GET  /api/progress/lectures/:courseId                │  │
│  │                                                        │  │
│  │  ┌──────────────────────────────────────────────────┐ │  │
│  │  │         Progress Model                           │ │  │
│  │  │ - userId                                         │ │  │
│  │  │ - courseId                                       │ │  │
│  │  │ - completedLectureIds: [lectureId, ...]         │ │  │
│  │  │ - percentComplete                                │ │  │
│  │  └──────────────────────────────────────────────────┘ │  │
│  └────────────────────────────────────────────────────────┘  │
│                                                                │
└─────────────────────────────────────────────────────────────────┘
```

---

## Data Flow: HTML5 Video Completion

```
Student Opens Course
         │
         ▼
┌─────────────────────────────────┐
│ Fetch Lectures                  │
│ GET /api/course/:id/lectures    │
└──────────────┬──────────────────┘
               │
               ▼
┌─────────────────────────────────┐
│ Fetch Lecture Progress          │
│ GET /api/progress/lectures/:id  │
└──────────────┬──────────────────┘
               │
               ▼ (Set State)
      ┌─────────────────────┐
      │ lectures: []        │
      │ selectedLecture: {} │
      │ courseProgress: 0%  │
      │ completedLectures:{}│
      └─────────────────────┘
               │
               ▼
        Render Lecture Player
        ┌──────────────────┐
        │ HTML5 Video      │
        │ Progress: 0%     │
        └────────┬─────────┘
                 │
        Student Watches Video
                 │
        ┌────────▼────────┐
        │ onTimeUpdate    │
        │ event listener  │
        │ Fire every 100ms│
        │ Calculate: %    │
        │ Update state    │
        └────────┬────────┘
                 │
        ┌────────▼───────────────────────┐
        │ Check: progress >= 90%?        │
        │ If YES: Show "Mark as complete"│
        │ If NO: Show "X% watched"       │
        └────────┬───────────────────────┘
                 │
        ┌────────▼──────────────────┐
        │ Video Ends OR             │
        │ Manual Complete Clicked   │
        └────────┬──────────────────┘
                 │
                 ▼
        handleLectureComplete()
                 │
        ┌────────▼──────────────────────────┐
        │ POST /api/progress/lecture/mark   │
        │ Body: {                           │
        │   courseId,                       │
        │   lectureId,                      │
        │   progressPercent: 100            │
        │ }                                 │
        └────────┬──────────────────────────┘
                 │
                 ▼
        ┌─────────────────────────────┐
        │ Backend Processes:          │
        │ 1. Validate enrollment      │
        │ 2. Add to completed array   │
        │ 3. Calculate new %          │
        │ 4. Save to DB               │
        │ 5. Return updated progress  │
        └────────┬────────────────────┘
                 │
                 ▼ (Response)
        ┌─────────────────────────────┐
        │ Update Local State:         │
        │ - Add to completedLectures  │
        │ - Mark as isCompleted       │
        │ - Recalculate progress %    │
        │ - Update UI                 │
        └────────┬────────────────────┘
                 │
                 ▼
        ┌─────────────────────────────┐
        │ Show Completion Badge: ✓    │
        │ Update Progress Bar         │
        │ Show Toast: Success!        │
        │ Disable Complete Button     │
        └─────────────────────────────┘
```

---

## Data Flow: YouTube Video Completion

```
Student Opens Course
         │
         ▼
┌─────────────────────────────────┐
│ Fetch Lectures                  │
│ GET /api/course/:id/lectures    │
└──────────────┬──────────────────┘
               │
               ▼
┌─────────────────────────────────┐
│ Fetch Lecture Progress          │
│ GET /api/progress/lectures/:id  │
└──────────────┬──────────────────┘
               │
               ▼ (Set State)
      ┌─────────────────────┐
      │ lectures: []        │
      │ selectedLecture: {} │
      │ courseProgress: 0%  │
      │ completedLectures:{}│
      └─────────────────────┘
               │
               ▼
        Render Lecture Player
        ┌──────────────────┐
        │ YouTube iframe   │
        │ No tracking      │
        │ Manual button    │
        └────────┬─────────┘
                 │
         Student Watches
         (No tracking here)
                 │
        ┌────────▼──────────────────┐
        │ Click "Mark as Completed" │
        │ Button is available       │
        └────────┬──────────────────┘
                 │
                 ▼
        handleLectureComplete()
                 │
        ┌────────▼──────────────────────┐
        │ POST /api/progress/lecture/mark
        │ Body: {                       │
        │   courseId,                   │
        │   lectureId,                  │
        │   progressPercent: 100        │
        │ }                             │
        └────────┬──────────────────────┘
                 │
                 ▼
        ┌─────────────────────────────┐
        │ Backend Processes:          │
        │ 1. Validate enrollment      │
        │ 2. Add to completed array   │
        │ 3. Calculate new %          │
        │ 4. Save to DB               │
        │ 5. Return updated progress  │
        └────────┬────────────────────┘
                 │
                 ▼ (Response)
        ┌─────────────────────────────┐
        │ Update Local State:         │
        │ - Add to completedLectures  │
        │ - Mark as isCompleted       │
        │ - Recalculate progress %    │
        │ - Update UI                 │
        └────────┬────────────────────┘
                 │
                 ▼
        ┌─────────────────────────────┐
        │ Show Completion Badge: ✓    │
        │ Update Progress Bar         │
        │ Show Toast: Success!        │
        │ Disable Complete Button     │
        └─────────────────────────────┘
```

---

## Component Hierarchy

```
StudentCoursePage (Page Component)
│
├── State Management
│   ├── selectedLecture
│   ├── courseProgress (0-100%)
│   ├── completedLectures (Set<string>)
│   ├── lectures (Lecture[])
│   ├── resources (Resource[])
│   └── notes (Note[])
│
├── API Calls
│   ├── coursesApi.getById()
│   ├── courseContentApi.getLectures()
│   ├── courseContentApi.getResources()
│   ├── courseContentApi.getNotes()
│   ├── progressApi.getCourseLectureProgress()
│   └── progressApi.markLectureComplete()
│
├── Event Handlers
│   ├── handleEnroll()
│   ├── handleLectureComplete()
│   ├── handleSelectLecture()
│   ├── fetchCourseData()
│   └── fetchLectureProgress()
│
└── UI Components
    │
    ├── Progress Card (Shows X/Y completed, %)
    │
    ├── LecturePlayer (Main Video Component)
    │   │
    │   ├── YouTube Path:
    │   │   ├── Iframe Renderer
    │   │   ├── Manual Complete Button
    │   │   └── Info Message
    │   │
    │   └── HTML5 Path:
    │       ├── Video Element
    │       ├── Progress Bar
    │       ├── Auto-complete Logic
    │       ├── Progress Display
    │       └── Manual Complete Option
    │
    └── Lecture List (Clickable Items)
        ├── Selected Highlight
        ├── Completion Badge
        ├── Duration Info
        └── Click Handler
```

---

## State Flow Diagram

```
┌──────────────────────────────────────────────────┐
│ Initial State (Component Mounted)                │
├──────────────────────────────────────────────────┤
│ lectures: []                                     │
│ selectedLecture: null                           │
│ courseProgress: 0                               │
│ completedLectures: Set([])                      │
└──────────────────────────────────────────────────┘
              │
              │ fetchCourseData()
              ▼
┌──────────────────────────────────────────────────┐
│ After API Call                                   │
├──────────────────────────────────────────────────┤
│ lectures: [Lecture, Lecture, ...]               │
│ selectedLecture: Lecture[0]                     │
│ courseProgress: 0 (no completions yet)          │
│ completedLectures: Set([])                      │
└──────────────────────────────────────────────────┘
              │
              │ Student watches first lecture
              │ and marks it complete
              ▼
        handleLectureComplete()
              │
              │ API Call Success
              ▼
┌──────────────────────────────────────────────────┐
│ After First Completion (1/5 lectures)            │
├──────────────────────────────────────────────────┤
│ lectures: [                                      │
│   {..., isCompleted: true},    ← Updated        │
│   {..., isCompleted: false},                    │
│   ...                                            │
│ ]                                                │
│ selectedLecture: {..., isCompleted: true}       │
│ courseProgress: 20 (1 of 5 = 20%)               │
│ completedLectures: Set([lecture_id_1])          │
└──────────────────────────────────────────────────┘
              │
              │ Student watches 2nd & 3rd lectures
              ▼
┌──────────────────────────────────────────────────┐
│ After Third Completion (3/5 lectures)            │
├──────────────────────────────────────────────────┤
│ courseProgress: 60 (3 of 5 = 60%)               │
│ completedLectures: Set([id1, id2, id3])         │
└──────────────────────────────────────────────────┘
              │
              │ Continue watching...
              ▼
┌──────────────────────────────────────────────────┐
│ Final State (All Completed - 5/5 lectures)       │
├──────────────────────────────────────────────────┤
│ courseProgress: 100 (Only when ALL complete!)   │
│ completedLectures: Set([id1, id2, id3, id4, id5])
│ All lectures: isCompleted: true                 │
│ All badges: ✓ visible                           │
└──────────────────────────────────────────────────┘
```

---

## API Request/Response Flow

```
┌─────────────────────────────────────────────────────┐
│ Request: Mark Lecture Complete                      │
├─────────────────────────────────────────────────────┤
│ POST /api/progress/lecture/mark                     │
│ Headers: { Authorization: "Bearer token" }         │
│ Body: {                                             │
│   courseId: "course_123",                           │
│   lectureId: "lecture_456",                         │
│   progressPercent: 100                              │
│ }                                                   │
└──────────────┬──────────────────────────────────────┘
               │
        Backend Processing
               │
               ▼
┌─────────────────────────────────────────────────────┐
│ Response: Progress Updated                          │
├─────────────────────────────────────────────────────┤
│ Status: 200 OK                                      │
│ {                                                   │
│   success: true,                                    │
│   data: {                                           │
│     courseId: "course_123",                         │
│     courseName: "TypeScript Fundamentals",          │
│     completedLectures: [                            │
│       "lecture_456"                                 │
│     ],                                              │
│     totalLectures: 5,                               │
│     percentage: 20,                                 │
│     lastUpdated: "2024-01-22T10:30:00Z"            │
│   }                                                 │
│ }                                                   │
└──────────────┬──────────────────────────────────────┘
               │
        Frontend Updates State
               │
               ▼
┌─────────────────────────────────────────────────────┐
│ Local State Update                                  │
├─────────────────────────────────────────────────────┤
│ completedLectures.add("lecture_456")                │
│ courseProgress = 20                                 │
│ lectures[0].isCompleted = true                      │
│ Re-render components                                │
└──────────────┬──────────────────────────────────────┘
               │
               ▼
        Show UI Feedback
        - Badge ✓
        - Progress bar updates
        - Toast notification
```

---

## Error Handling Flow

```
┌─────────────────────────────────┐
│ Error Scenarios                 │
├─────────────────────────────────┤
│                                 │
├─ Invalid YouTube URL           │
│  → No video plays              │
│  → Show error message          │
│  → Offer fallback link         │
│                                 │
├─ API Call Fails                │
│  → State doesn't update        │
│  → Show error toast            │
│  → User can retry              │
│                                 │
├─ User not enrolled             │
│  → Backend returns 403         │
│  → Frontend shows enrollment   │
│  → Prevents progress saving    │
│                                 │
├─ Network timeout               │
│  → Catch promise rejection     │
│  → Show timeout message        │
│  → Allow retry                 │
│                                 │
└─ Database error                │
│  → Backend returns 500         │
│  → Log error server-side       │
│  → Frontend shows generic error│
│                                 │
```

---

## Progress Calculation Logic

```
┌─────────────────────────────────────────────────────┐
│ Progress Calculation Algorithm                      │
├─────────────────────────────────────────────────────┤
│                                                     │
│ Input:                                              │
│ - completedLectureIds: string[] (from DB)           │
│ - totalLectures: number (from course)               │
│                                                     │
│ Processing:                                         │
│ ┌──────────────────────────────────────────────┐   │
│ │ IF totalLectures === 0:                      │   │
│ │   progress = 0  ← Never default to 100%!     │   │
│ │ ELSE IF completedLectureIds.length === 0:    │   │
│ │   progress = 0                               │   │
│ │ ELSE:                                        │   │
│ │   progress = (completed / total) × 100       │   │
│ │   IF completed === total:                    │   │
│ │     progress = 100 ← Only when ALL done      │   │
│ │   ELSE:                                      │   │
│ │     progress = Math.min(progress, 99)        │   │
│ └──────────────────────────────────────────────┘   │
│                                                     │
│ Output:                                             │
│ - progress: number (0-100)                         │
│                                                     │
│ Examples:                                           │
│ ┌──────────────────────────────────────────────┐   │
│ │ 0 lectures total → 0%                        │   │
│ │ 1/5 completed → 20%                          │   │
│ │ 2/5 completed → 40%                          │   │
│ │ 3/5 completed → 60%                          │   │
│ │ 4/5 completed → 80%                          │   │
│ │ 5/5 completed → 100%                         │   │
│ │ 0/0 completed → 0% (not 100%)                │   │
│ └──────────────────────────────────────────────┘   │
│                                                     │
└─────────────────────────────────────────────────────┘
```

---

## Video Source Detection Flow

```
URL Input
   │
   ▼
┌─────────────────────────────┐
│ isYouTubeUrl(url)?          │
└──────────┬──────────────────┘
           │
      Yes  │  No
    ┌──────┘
    │
    ├─ Extract Video ID
    │  getYouTubeVideoId()
    │  │
    │  ├─ youtu.be/{id}
    │  ├─ youtube.com/watch?v={id}
    │  ├─ youtube.com/embed/{id}
    │  └─ Regex fallback
    │
    ▼
┌──────────────────────────────┐
│ Generate Embed URL           │
│ youtube.com/embed/{videoId}  │
└──────────┬───────────────────┘
           │
           ▼
    ┌─────────────────┐
    │ YouTube Player  │
    │ (iframe)        │
    └─────────────────┘

           └─ No → isDirectVideoFile()?
              │
              Yes │ No
                  │
              ┌───┘
              │
              ├─ .mp4, .webm, .ogg, .mov
              │
              ▼
        ┌────────────────────┐
        │ HTML5 Player       │
        │ (video element)    │
        │ + Progress Tracking│
        └────────────────────┘

                   └─ No → Invalid URL
                      │
                      ▼
                  ┌──────────────┐
                  │ Error State  │
                  │ Show Message │
                  │ Offer Link   │
                  └──────────────┘
```

---

**Diagrams created to help visualize the system architecture and data flows.**
