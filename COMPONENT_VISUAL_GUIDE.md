# 🎨 COMPONENT VISUAL PREVIEW GUIDE

## 📸 What Each Component Looks Like

---

## 1️⃣ CourseCard Component

### Visual Structure:
```
┌─────────────────────────────────────┐
│  ┌─ CATEGORY ─┐     ┌─ ENROLLED ─┐ │ ← Badges
│  └────────────┘     └─────────────┘ │
│                                     │
│         [THUMBNAIL IMAGE]           │ ← Aspect video (16:9)
│        (or gradient fallback)       │   Hover: Scale 110%
│                                     │
├─────────────────────────────────────┤
│  📚 Course Title (Bold, 2 lines)   │ ← Font: Poppins
│                                     │
│  Description text preview...        │ ← 2 lines max, gray
│                                     │
│  👤 Instructor Name                 │ ← Avatar + name
│                                     │
│  📖 12 lectures  📄 5 resources     │ ← Icons + counts
│                                     │
│  ──────────────────────────────────│
│  Progress          75% ▓▓▓▓▓▓▓░░░   │ ← If enrolled
│  9/12 lectures     3/5 resources    │   Animated bar
│  ──────────────────────────────────│
│                                     │
│  [ Continue Learning → ]            │ ← If enrolled
│  [ Enroll Now ]                     │ ← If not enrolled
└─────────────────────────────────────┘
```

### States:
- **Hover:** Lifts up (-translate-y-1), shadow increases
- **Enrolled:** Shows progress bar + green badge
- **Not Enrolled:** Blue gradient button
- **Loading:** Spinner + "Enrolling..." text

### Colors:
- Background: White
- Border: Gray → Primary on hover
- Badge: Blue (category), Green (enrolled)
- Progress: Blue gradient

---

## 2️⃣ ProgressCard Component

### Visual Structure:
```
┌─────────────────────────────────────────────┐
│ 🎯 GRADIENT BACKGROUND (Blue)              │
│    with blur pattern overlay                │
│                                             │
│  📈 Your Progress                           │
│                                             │
│  75%      Complete                          │ ← Large display
│  ████████████████████████░░░░░              │ ← Animated bar
│                                             │
│  ┌──────────────┐  ┌──────────────┐       │
│  │ 📖 Lectures  │  │ 📄 Resources │       │ ← Glass cards
│  │              │  │              │       │
│  │   9/12       │  │    3/5       │       │ ← Big numbers
│  │   75% done   │  │   60% done   │       │ ← Percentage
│  └──────────────┘  └──────────────┘       │
│                                             │
│  ┌─────────────────────────────────────┐  │
│  │ 🏆 Quiz Unlocked!                   │  │ ← If 100%
│  │ Take the quiz to earn certificate   │  │   Green glass
│  └─────────────────────────────────────┘  │
│                                             │
│  "Keep learning to unlock more content!"   │ ← Motivation
└─────────────────────────────────────────────┘
```

### Colors:
- Background: Blue gradient (600→700→800)
- Text: White
- Glass cards: White/10 with backdrop blur
- Progress bar: White with glow
- Quiz notification: Green/20

### Animations:
- Progress bar: Animates width on load
- Background: Blur circles

---

## 3️⃣ VideoPlayer Component

### Visual Structure:
```
┌─────────────────────────────────────────────┐
│                                             │
│                                             │
│           [VIDEO PLAYING]                   │ ← Black bg
│          with HTML5 controls                │   Rounded 2xl
│                                             │   Strong shadow
│                                             │
│  ◯ 00:05 ──●────────── 10:30 🔊 ⚙️ ⛶     │ ← Native controls
│                                             │
│  ╔═════════════════════════════════════╗  │
│  ║    Hover: Play icon overlay         ║  │ ← On hover
│  ╚═════════════════════════════════════╝  │
│                                             │
│  └─ Gradient fade at bottom ─────────────┘ │
└─────────────────────────────────────────────┘
```

### Features:
- Rounded corners (2xl)
- Black background
- Gradient overlay at bottom
- Play icon on hover (glass effect)
- Triggers `onComplete()` when video ends
- Auto-converts `/uploads` URLs

---

## 4️⃣ ContentListItem Component

### Visual Structure (3 States):

#### A) CURRENT (Playing):
```
┌─────────────────────────────────────────────┐
│ ☑ 🎬 Introduction to React          [▶]   │ ← Blue highlight
│     Video Lecture                           │   Border: Primary
└─────────────────────────────────────────────┘
```

#### B) COMPLETED:
```
┌─────────────────────────────────────────────┐
│ ✅ 🎬 Introduction to React         [✓ Done]│ ← Green tint
│     Video Lecture                           │   Border: Success
└─────────────────────────────────────────────┘
```

#### C) DEFAULT (Not started):
```
┌─────────────────────────────────────────────┐
│ ☐ 🎬 Introduction to React                 │ ← White bg
│     Video Lecture                           │   Gray border
└─────────────────────────────────────────────┘
```

#### D) RESOURCE with Download:
```
┌─────────────────────────────────────────────┐
│ ☐ 📄 Course Materials.pdf            [⬇]  │ ← Download button
│     Downloadable Resource                   │
└─────────────────────────────────────────────┘
```

### Elements:
- Left: Checkbox (toggle completion)
- Icon: PlayCircle (lecture) or FileText (resource)
- Title + subtitle
- Right: Status badge or download button

### Hover:
- Border color changes
- Gradient overlay slides in
- Cursor: pointer

---

## 5️⃣ Dashboard Page Layout

### Visual Structure:
```
┌──────────────────────────────────────────────────────┐
│                                                       │
│  ┌──────────────────────────────────────────────┐  │
│  │ ✨ Welcome back!                             │  │ ← Hero gradient
│  │                                               │  │   Blue gradient
│  │ Hey, John! 👋                                │  │   with blur bg
│  │                                               │  │
│  │ Continue your learning journey today.        │  │
│  └──────────────────────────────────────────────┘  │
│                                                       │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐  │
│  │ 📚  24  │ │ 📈  12  │ │ 🏆  8   │ │ 🎯 75% │  │ ← Stats grid
│  │ Enrolled│ │Progress │ │Complete │ │Avg Prog│  │   4 cards
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘  │
│                                                       │
│  Your Courses                                        │
│  Continue where you left off                         │
│                                                       │
│  ┌──────┐ ┌──────┐ ┌──────┐                        │
│  │Course│ │Course│ │Course│                        │ ← CourseCard
│  │Card 1│ │Card 2│ │Card 3│                        │   grid
│  └──────┘ └──────┘ └──────┘                        │
│                                                       │
│  Explore More Courses                                │
│  Discover new skills and knowledge                   │
│                                                       │
│  ┌──────┐ ┌──────┐ ┌──────┐                        │
│  │Course│ │Course│ │Course│                        │ ← Available
│  │Card 4│ │Card 5│ │Card 6│                        │   courses
│  └──────┘ └──────┘ └──────┘                        │
│                                                       │
└──────────────────────────────────────────────────────┘
```

### Layout:
- Hero: Full width gradient banner
- Stats: 4 columns (responsive: 2→4)
- Courses: 3 columns (responsive: 1→2→3)
- Spacing: 8 units between sections

---

## 🎨 COLOR PALETTE VISUAL

### Primary Blue Scale:
```
50  ■ #eff6ff  Very light blue
100 ■ #dbeafe  Light blue
200 ■ #bfdbfe  
300 ■ #93c5fd  
400 ■ #60a5fa  
500 ■ #3b82f6  ← Main brand color
600 ■ #2563eb  ← Buttons, CTAs
700 ■ #1d4ed8  
800 ■ #1e40af  
900 ■ #1e3a8a  Dark blue
```

### Success Green Scale:
```
50  ■ #f0fdf4  Very light green
100 ■ #dcfce7  
200 ■ #bbf7d0  
500 ■ #22c55e  ← Main success
600 ■ #16a34a  
700 ■ #15803d  Darker green
```

### Neutral Gray Scale:
```
50  ■ #fafafa  Page background
100 ■ #f5f5f5  
200 ■ #e5e5e5  Borders
600 ■ #525252  Secondary text
900 ■ #171717  Body text
```

---

## 📐 SPACING SCALE

```
gap-4   = 1rem    (16px)  - Small gaps
gap-6   = 1.5rem  (24px)  - Medium gaps ✨ Most common
gap-8   = 2rem    (32px)  - Large gaps

p-4     = 1rem    (16px)  - Small padding
p-6     = 1.5rem  (24px)  - Medium padding ✨ Most common
p-8     = 2rem    (32px)  - Large padding
p-12    = 3rem    (48px)  - Hero padding

space-y-4  = Vertical spacing (16px)
space-y-8  = Vertical spacing (32px) ✨ Between sections
```

---

## 🎭 ANIMATION SHOWCASE

### Entrance Animations:
```
fade-in    : Opacity 0 → 1 (0.3s)
slide-up   : translateY(20px) → 0 (0.4s)
scale-in   : scale(0.95) → 1 (0.3s)
```

### Stagger Effect:
```
Card 1: delay 0ms    ┌─┐
Card 2: delay 100ms  └─┼─┐
Card 3: delay 200ms    └─┼─┐
Card 4: delay 300ms      └─┘
```

### Hover Effects:
```
Before:  ┌──────┐
         │ Card │  shadow-soft
         └──────┘

Hover:   ┌──────┐
      ↑  │ Card │  shadow-medium + -translate-y-1
         └──────┘
```

---

## 📱 RESPONSIVE BEHAVIOR

### Desktop (lg: 1024px+):
```
┌────────┐ ┌────────┐ ┌────────┐
│ Card 1 │ │ Card 2 │ │ Card 3 │  3 columns
└────────┘ └────────┘ └────────┘
```

### Tablet (md: 768px+):
```
┌────────┐ ┌────────┐
│ Card 1 │ │ Card 2 │  2 columns
└────────┘ └────────┘
┌────────┐
│ Card 3 │
└────────┘
```

### Mobile (<768px):
```
┌────────┐
│ Card 1 │  1 column
└────────┘
┌────────┐
│ Card 2 │
└────────┘
┌────────┐
│ Card 3 │
└────────┘
```

---

## 🔥 SPECIAL EFFECTS

### Glass-morphism:
```
┌─────────────────────┐
│ bg-white/10         │ ← 10% opacity white
│ backdrop-blur-sm    │ ← Blur background
│ border-white/20     │ ← Subtle border
└─────────────────────┘
```

### Progress Bar Animation:
```
Frame 1: ░░░░░░░░░░░░░░ (0%)
Frame 2: ▓░░░░░░░░░░░░░ (10%)
Frame 3: ▓▓▓▓▓░░░░░░░░░ (50%)
Frame 4: ▓▓▓▓▓▓▓▓▓░░░░░ (75%)
         └─ Animates over 0.5s ─┘
```

### Gradient Overlays:
```
┌─────────────────────┐
│                     │ ← Transparent
│   [Content]         │
│                     │
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│ ← Gradient fade (black/50)
└─────────────────────┘
```

---

## 💡 USAGE TIPS

1. **Always preview on:**
   - Mobile (360px width)
   - Tablet (768px width)
   - Desktop (1440px width)

2. **Test hover states** on all interactive elements

3. **Check animations** don't conflict (only one entrance animation per element)

4. **Verify contrast** for accessibility (text should be readable)

5. **Use consistent spacing** throughout the page

---

**Visual reference complete! Use this to understand how components look and behave. 🎨**
