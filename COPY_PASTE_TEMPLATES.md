# 🚀 NEXT IMMEDIATE STEPS (COPY-PASTE READY)

## ⚡ PHASE 1: Backend Files Activation (5 MINUTES)

### Option A: Windows PowerShell
```powershell
cd C:\Users\adity\OneDrive\Desktop\"ai ed platform"\backend\routes
Copy-Item courseRoutes-minimal.js -Destination courseRoutes.js -Force

cd ..\controllers
Copy-Item courseController-minimal.js -Destination courseController.js -Force

# Verify
ls routes\courseRoutes.js
ls controllers\courseController.js
```

### Option B: Command Prompt
```cmd
cd C:\Users\adity\OneDrive\Desktop\ai ed platform\backend\routes
copy courseRoutes-minimal.js courseRoutes.js

cd ..\controllers
copy courseController-minimal.js courseController.js

dir routes\*.js
dir controllers\*.js
```

### Option C: Manual (Drag & Drop)
1. Open Explorer: `C:\Users\adity\OneDrive\Desktop\ai ed platform\backend\routes`
2. Copy `courseRoutes-minimal.js`
3. Paste as `courseRoutes.js` (replace existing)
4. Same for controllers folder with `courseController-minimal.js`

---

## 🧪 PHASE 2: Test Backend (5 MINUTES)

```bash
cd backend
npm start

# Expected output:
# ✅ RUNNING THIS FILE: ...\server.js
# ✅ MongoDB Connected
# 🚀 API Server Running!
# URL: http://localhost:5000/api
```

### Test API
```bash
# In another terminal:
curl http://localhost:5000/api/courses
# Should return: {"success":true,"count":0,"courses":[]}
```

---

## 📝 PHASE 3: Frontend Pages (TEMPLATES PROVIDED)

### Page 1: Instructor Dashboard
**Location**: `app/(dashboard)/instructor/page.tsx`
**Current Status**: Exists, needs simplification
**Time**: 10 min

**Replace everything with**:
```typescript
"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/lib/auth-context"
import { Plus, Trash2, Edit, Loader2, BookOpen } from "lucide-react"
import { toast } from "@/lib/toast"

interface Course {
  _id: string
  title: string
  description: string
  thumbnail?: string
  price?: number
  lectures?: any[]
  resources?: any[]
}

export default function InstructorPage() {
  const router = useRouter()
  const { user, isLoading: authLoading } = useAuth()
  const [courses, setCourses] = useState<Course[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!authLoading && user?.role !== "instructor") {
      router.push("/dashboard")
      return
    }
    if (user) fetchCourses()
  }, [user, authLoading])

  const fetchCourses = async () => {
    try {
      setIsLoading(true)
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/courses`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
      if (!response.ok) throw new Error("Failed to fetch")
      const data = await response.json()
      const myCourses = data.courses.filter(
        (c: any) => c.createdBy._id === user?.id || c.instructor === user?.id
      )
      setCourses(myCourses)
    } catch (error) {
      console.error(error)
      toast.error("Failed to load courses")
    } finally {
      setIsLoading(false)
    }
  }

  const deleteCourse = async (courseId: string) => {
    if (!confirm("Delete this course?")) return
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/courses/${courseId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
      if (!response.ok) throw new Error("Failed to delete")
      setCourses(courses.filter((c) => c._id !== courseId))
      toast.success("Course deleted")
    } catch (error) {
      console.error(error)
      toast.error("Failed to delete")
    }
  }

  if (authLoading || isLoading) {
    return <div className="flex items-center justify-center min-h-screen"><Loader2 className="h-8 w-8 animate-spin" /></div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Instructor Dashboard</h1>
          <p className="text-muted-foreground">Manage your courses</p>
        </div>
        <Link href="/instructor/create-course">
          <Button><Plus className="mr-2 h-4 w-4" />Create Course</Button>
        </Link>
      </div>

      {courses.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground mb-4">No courses yet</p>
            <Link href="/instructor/create-course">
              <Button>Create Your First Course</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
          {courses.map((course) => (
            <Card key={course._id} className="overflow-hidden">
              {course.thumbnail && (
                <div className="aspect-video w-full overflow-hidden bg-muted">
                  <img src={course.thumbnail} alt={course.title} className="h-full w-full object-cover" />
                </div>
              )}
              <CardHeader>
                <CardTitle className="line-clamp-2">{course.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span>{course.lectures?.length || 0} lectures</span>
                  <span>{course.resources?.length || 0} resources</span>
                </div>
                <div className="flex gap-2">
                  <Link href={`/instructor/courses/${course._id}/manage`} className="flex-1">
                    <Button variant="outline" className="w-full"><Edit className="h-4 w-4 mr-2" />Manage</Button>
                  </Link>
                  <Button variant="destructive" size="icon" onClick={() => deleteCourse(course._id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
```

---

### Page 2: Browse Courses
**Location**: `app/(dashboard)/courses/page.tsx`
**Replace with**:
```typescript
"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2 } from "lucide-react"
import Link from "next/link"
import { toast } from "@/lib/toast"

interface Course {
  _id: string
  title: string
  description: string
  thumbnail?: string
  price: number
  category: string
  createdBy: { name: string }
}

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [enrolling, setEnrolling] = useState<string | null>(null)

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/courses`)
        if (!response.ok) throw new Error("Failed")
        const data = await response.json()
        setCourses(data.courses || [])
      } catch (error) {
        console.error(error)
        toast.error("Failed to load courses")
      } finally {
        setLoading(false)
      }
    }
    fetchCourses()
  }, [])

  const handleEnroll = async (courseId: string) => {
    const token = localStorage.getItem("token")
    if (!token) {
      toast.error("Please login to enroll")
      return
    }
    setEnrolling(courseId)
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/courses/${courseId}/enroll`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        }
      )
      if (!response.ok) throw new Error("Failed to enroll")
      toast.success("Enrolled successfully!")
    } catch (error) {
      toast.error("Failed to enroll")
    } finally {
      setEnrolling(null)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Browse Courses</h1>
        <p className="text-muted-foreground">Explore our collection</p>
      </div>

      {courses.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-muted-foreground">No courses available</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <Card key={course._id} className="overflow-hidden">
              {course.thumbnail && (
                <div className="aspect-video w-full overflow-hidden bg-muted">
                  <img src={course.thumbnail} alt={course.title} className="h-full w-full object-cover" />
                </div>
              )}
              <CardHeader>
                <CardTitle className="line-clamp-2">{course.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm line-clamp-2">{course.description}</p>
                <div className="flex justify-between items-center">
                  <span className="font-bold">${course.price}</span>
                  <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">{course.category}</span>
                </div>
                <p className="text-xs text-muted-foreground">By {course.createdBy.name}</p>
                <Button
                  onClick={() => handleEnroll(course._id)}
                  disabled={enrolling === course._id}
                  className="w-full"
                >
                  {enrolling === course._id ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : null}
                  Enroll Now
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
```

---

### Page 3: My Courses
**Location**: `app/(dashboard)/my-courses/page.tsx`
**Replace existing content with**:
```typescript
"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2 } from "lucide-react"
import Link from "next/link"
import { toast } from "@/lib/toast"

interface Course {
  _id: string
  title: string
  description: string
  thumbnail?: string
  price: number
  lectures?: any[]
}

export default function MyCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/courses/enrollment/my-courses`,
          { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
        )
        if (!response.ok) throw new Error("Failed")
        const data = await response.json()
        setCourses(data.courses || [])
      } catch (error) {
        console.error(error)
        toast.error("Failed to load courses")
      } finally {
        setLoading(false)
      }
    }
    fetchCourses()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My Courses</h1>
        <p className="text-muted-foreground">Your enrolled courses</p>
      </div>

      {courses.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-muted-foreground mb-4">No courses yet. Start learning!</p>
            <Link href="/courses">
              <Button>Browse Courses</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
          {courses.map((course) => (
            <Card key={course._id} className="overflow-hidden">
              {course.thumbnail && (
                <div className="aspect-video w-full overflow-hidden bg-muted">
                  <img src={course.thumbnail} alt={course.title} className="h-full w-full object-cover" />
                </div>
              )}
              <CardHeader>
                <CardTitle className="line-clamp-2">{course.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm line-clamp-2">{course.description}</p>
                <span className="text-sm">{course.lectures?.length || 0} lectures</span>
                <Link href={`/courses/${course._id}`} className="w-full">
                  <Button className="w-full">Go to Course</Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
```

---

### Page 4: Course Content (NEW FILE)
**Create new file**: `app/(dashboard)/courses/[courseId]/page.tsx`

```typescript
"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, Download } from "lucide-react"
import { toast } from "@/lib/toast"

interface Lecture {
  _id: string
  title: string
  videoUrl: string
}

interface Resource {
  _id: string
  title: string
  pdfUrl: string
}

interface Course {
  _id: string
  title: string
  description: string
  thumbnail?: string
  lectures: Lecture[]
  resources: Resource[]
}

export default function CourseContentPage() {
  const params = useParams()
  const courseId = params.courseId as string
  const [course, setCourse] = useState<Course | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [selectedLecture, setSelectedLecture] = useState<Lecture | null>(null)

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/courses/${courseId}/content`,
          { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
        )
        if (response.status === 403) {
          setError("Please enroll in this course first")
          return
        }
        if (!response.ok) throw new Error("Failed to load course")
        const data = await response.json()
        setCourse(data.course)
        if (data.course.lectures.length > 0) {
          setSelectedLecture(data.course.lectures[0])
        }
      } catch (err) {
        console.error(err)
        setError("Failed to load course content")
        toast.error("Failed to load course")
      } finally {
        setLoading(false)
      }
    }
    fetchCourse()
  }, [courseId])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-destructive mb-4">{error}</p>
        <Button onClick={() => window.history.back()}>Go Back</Button>
      </div>
    )
  }

  if (!course) {
    return <div className="text-center py-12">Course not found</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{course.title}</h1>
        <p className="text-muted-foreground">{course.description}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {selectedLecture ? (
            <Card>
              <CardContent className="p-0">
                <video
                  controls
                  className="w-full rounded-lg"
                  src={selectedLecture.videoUrl}
                  key={selectedLecture._id}
                >
                  Your browser doesn't support HTML5 video.
                </video>
              </CardContent>
              <CardHeader>
                <CardTitle>{selectedLecture.title}</CardTitle>
              </CardHeader>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <p className="text-muted-foreground">No lectures available</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Lectures */}
          <Card>
            <CardHeader>
              <CardTitle>Lectures ({course.lectures.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {course.lectures.map((lecture) => (
                <Button
                  key={lecture._id}
                  variant={selectedLecture?._id === lecture._id ? "default" : "outline"}
                  className="w-full justify-start text-left h-auto py-2 px-3 truncate"
                  onClick={() => setSelectedLecture(lecture)}
                >
                  {lecture.title}
                </Button>
              ))}
            </CardContent>
          </Card>

          {/* Resources */}
          {course.resources.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Resources ({course.resources.length})</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {course.resources.map((resource) => (
                  <a
                    key={resource._id}
                    href={resource.pdfUrl}
                    download
                    className="flex items-center justify-between p-2 border rounded hover:bg-accent"
                  >
                    <span className="text-sm truncate flex-1">{resource.title}</span>
                    <Download className="h-4 w-4 ml-2" />
                  </a>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
```

---

## ✅ COMPLETION CHECKLIST

- [ ] Phase 1: Copy backend files (5 min)
- [ ] Phase 2: Test backend works (5 min)
- [ ] Phase 3.1: Update instructor dashboard (10 min)
- [ ] Phase 3.2: Update courses browse page (10 min)
- [ ] Phase 3.3: Update my-courses page (8 min)
- [ ] Phase 3.4: Create course content page (7 min)
- [ ] Phase 4: Test full flow (20 min)
- [ ] **TOTAL: ~75 minutes**

---

## 🎬 HOW TO USE THIS DOCUMENT

1. **Copy** the template code
2. **Paste** into the target file (replace everything)
3. **Save** the file
4. Repeat for each page
5. Run `npm run dev` to test

---

**THAT'S IT!** You now have everything needed to complete the minimal stable version.

