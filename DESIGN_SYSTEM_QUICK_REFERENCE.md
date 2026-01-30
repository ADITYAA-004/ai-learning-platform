# 🎨 DESIGN SYSTEM QUICK REFERENCE

## 🎯 Use This When Building New Pages/Components

---

## 📐 LAYOUT PATTERNS

### Container with Spacing
```tsx
<div className="space-y-8 pb-12">
  {/* Your content */}
</div>
```

### Responsive Grid
```tsx
{/* 1 col mobile, 2 col tablet, 3 col desktop */}
<div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
  {/* Cards */}
</div>

{/* Stats Grid: 2 col mobile, 4 col desktop */}
<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
  {/* Stat cards */}
</div>
```

---

## 🎨 COLORS (TailwindCSS)

### Primary (Blue)
```tsx
bg-primary-50    // Lightest background
bg-primary-100   // Light background
bg-primary-500   // Main brand color
bg-primary-600   // Buttons, CTAs
bg-primary-900   // Darkest
text-primary-600 // Text/icons
```

### Success (Green)
```tsx
bg-success-50    // Light background
bg-success-500   // Main success
text-success-700 // Success text
```

### Error/Warning/Neutral
```tsx
bg-error-50      // Error background
bg-warning-500   // Warning accent
bg-gray-50       // Page background
text-gray-900    // Body text
text-gray-600    // Secondary text
```

---

## ✨ SHADOWS

```tsx
shadow-soft      // Cards, subtle elevation
shadow-medium    // Hover states, dropdowns
shadow-strong    // Modals, popovers
shadow-premium   // Hero sections
shadow-glow      // Animated elements (progress bars)
```

### Example Usage
```tsx
<div className="rounded-2xl bg-white shadow-soft hover:shadow-medium transition-all">
  Card content
</div>
```

---

## 📝 TYPOGRAPHY

### Fonts
```tsx
font-sans        // Body text (Inter) - default
font-display     // Headings (Poppins) - use for h1-h6
font-mono        // Code blocks
```

### Heading Hierarchy
```tsx
<h1 className="font-display text-4xl md:text-5xl font-bold text-gray-900">
  Main Hero Title
</h1>

<h2 className="font-display text-2xl font-bold text-gray-900">
  Section Title
</h2>

<h3 className="font-display text-lg font-bold text-gray-900">
  Card Title
</h3>

<p className="text-sm text-gray-600">
  Secondary text
</p>
```

---

## 🎭 ANIMATIONS

### Entrance Animations
```tsx
animate-fade-in     // Fade in (0.3s)
animate-slide-up    // Slide from bottom (0.4s)
animate-slide-down  // Slide from top (0.4s)
animate-scale-in    // Scale up (0.3s)
```

### Usage with Stagger
```tsx
{items.map((item, index) => (
  <div
    key={item.id}
    className="animate-slide-up"
    style={{ animationDelay: `${index * 100}ms` }}
  >
    {/* Content */}
  </div>
))}
```

### Continuous Animations
```tsx
animate-pulse-slow    // Subtle pulse (3s)
animate-bounce-subtle // Gentle bounce (2s)
animate-shimmer       // Loading shimmer (2s)
```

---

## 🔘 BUTTONS

### Primary CTA
```tsx
<Button className="bg-primary-600 hover:bg-primary-700 text-white shadow-soft hover:shadow-medium transition-all">
  Get Started
</Button>
```

### Gradient Button
```tsx
<Button className="bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white shadow-medium">
  Enroll Now
</Button>
```

### Ghost Button
```tsx
<Button variant="ghost" className="text-gray-600 hover:text-gray-900">
  Learn More
</Button>
```

---

## 📦 CARDS

### Basic Card
```tsx
<div className="rounded-2xl bg-white p-6 shadow-soft hover:shadow-medium transition-all">
  Card content
</div>
```

### Card with Hover Lift
```tsx
<div className="rounded-2xl bg-white p-6 shadow-soft hover:shadow-medium hover:-translate-y-1 transition-all duration-300">
  Card content
</div>
```

### Stat Card
```tsx
<div className="group rounded-2xl bg-white p-6 shadow-soft hover:shadow-medium hover:-translate-y-1 transition-all">
  <div className="inline-flex items-center justify-center h-12 w-12 rounded-xl bg-primary-100 mb-4">
    <BookOpen className="h-6 w-6 text-primary-600" />
  </div>
  <div className="font-display text-3xl font-bold text-gray-900 mb-1">
    24
  </div>
  <div className="text-sm text-gray-600">Enrolled Courses</div>
</div>
```

---

## 🌟 HERO SECTIONS

### Gradient Hero
```tsx
<div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 p-8 md:p-12 shadow-strong">
  {/* Background Pattern */}
  <div className="absolute inset-0 opacity-10">
    <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full -translate-y-48 translate-x-48 blur-3xl" />
  </div>
  
  {/* Content */}
  <div className="relative z-10">
    <h1 className="font-display text-4xl md:text-5xl font-bold text-white mb-3">
      Welcome Back!
    </h1>
    <p className="text-primary-100 text-lg">
      Continue your learning journey
    </p>
  </div>
</div>
```

---

## 📊 PROGRESS BARS

### Simple Progress
```tsx
<div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden">
  <div
    className="h-full bg-gradient-to-r from-primary-500 to-primary-600 rounded-full transition-all duration-500"
    style={{ width: `${progress}%` }}
  />
</div>
```

### Animated Progress (appears on load)
```tsx
<div className="h-3 w-full bg-white/20 rounded-full overflow-hidden">
  <div
    className="h-full bg-white rounded-full animate-progress-bar shadow-glow"
    style={{ width: `${progress}%` }}
  />
</div>
```

---

## 🏷️ BADGES

### Category Badge
```tsx
<div className="rounded-lg bg-primary-100 px-3 py-1 text-xs font-semibold text-primary-700">
  Web Development
</div>
```

### Status Badge (Completed)
```tsx
<div className="flex items-center gap-1 px-2 py-1 rounded-full bg-success-100 border border-success-200">
  <CheckCircle2 className="h-3 w-3 text-success-700" />
  <span className="text-xs font-semibold text-success-700">Done</span>
</div>
```

### Status Badge (Playing)
```tsx
<div className="flex items-center gap-1 px-2 py-1 rounded-full bg-primary-100 border border-primary-200">
  <Circle className="h-3 w-3 text-primary-700 animate-pulse" />
  <span className="text-xs font-semibold text-primary-700">Playing</span>
</div>
```

---

## 🖼️ IMAGES

### With Rounded Corners + Hover Effect
```tsx
<div className="aspect-video overflow-hidden rounded-2xl">
  <img
    src={thumbnail}
    alt={title}
    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
  />
</div>
```

### Gradient Fallback (no image)
```tsx
<div className="aspect-video overflow-hidden rounded-2xl bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center">
  <BookOpen className="h-16 w-16 text-primary-400" />
</div>
```

---

## 🎯 HOVER EFFECTS

### Lift + Shadow
```tsx
hover:shadow-medium hover:-translate-y-1 transition-all duration-300
```

### Scale
```tsx
hover:scale-105 transition-transform duration-300
```

### Gradient Overlay
```tsx
<div className="group relative">
  {/* Content */}
  <div className="absolute inset-0 bg-gradient-to-r from-primary-500/0 to-primary-500/0 group-hover:from-primary-500/5 group-hover:to-transparent transition-all duration-300 pointer-events-none" />
</div>
```

---

## ⚡ LOADING STATES

### Spinner
```tsx
<div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-500 border-t-transparent" />
```

### Loading Card (Shimmer)
```tsx
<div className="h-64 w-full bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 animate-shimmer rounded-2xl" 
     style={{ backgroundSize: '200% 100%' }} />
```

---

## 🎨 GLASS-MORPHISM

### Glass Card
```tsx
<div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
  Content
</div>
```

---

## 📱 RESPONSIVE BREAKPOINTS

```tsx
// Mobile First
className="text-base"             // Base (mobile)
className="md:text-lg"            // Tablet (768px+)
className="lg:text-xl"            // Desktop (1024px+)
className="xl:text-2xl"           // Large desktop (1280px+)

// Common patterns
className="p-6 md:p-8 lg:p-12"    // Responsive padding
className="grid-cols-1 md:grid-cols-2 lg:grid-cols-3"  // Responsive grid
```

---

## 🔥 PRO TIPS

1. **Always use transitions:**
   ```tsx
   transition-all duration-300
   ```

2. **Combine hover effects:**
   ```tsx
   hover:shadow-medium hover:-translate-y-1 hover:border-primary-500
   ```

3. **Use rounded corners:**
   - Small elements: `rounded-lg` or `rounded-xl`
   - Cards: `rounded-2xl`
   - Hero sections: `rounded-3xl`

4. **Consistent spacing:**
   - Gap in grids: `gap-6`
   - Vertical spacing: `space-y-8`
   - Padding: `p-6` or `p-8`

5. **Icons:**
   - Small: `h-4 w-4`
   - Medium: `h-6 w-6`
   - Large: `h-8 w-8`

6. **Stagger animations for lists:**
   ```tsx
   {items.map((item, i) => (
     <div 
       className="animate-fade-in" 
       style={{ animationDelay: `${i * 100}ms` }}
     />
   ))}
   ```

---

## 🚀 COPY-PASTE TEMPLATES

### Empty State
```tsx
<div className="flex flex-col items-center justify-center py-20 text-center">
  <div className="bg-primary-100 rounded-full p-6 mb-6">
    <BookOpen className="h-16 w-16 text-primary-600" />
  </div>
  <h3 className="font-display text-2xl font-bold text-gray-900 mb-2">
    No items found
  </h3>
  <p className="text-gray-600 max-w-md">
    Start by adding your first item.
  </p>
  <Button className="mt-6">Add Item</Button>
</div>
```

### Error Alert
```tsx
<div className="rounded-xl border border-error-200 bg-error-50 p-4">
  <div className="flex items-start gap-3">
    <AlertCircle className="h-5 w-5 text-error-600 flex-shrink-0 mt-0.5" />
    <div>
      <p className="text-error-800 font-semibold">Error Title</p>
      <p className="text-error-700 text-sm">Error message details</p>
    </div>
  </div>
</div>
```

---

**Save this file for quick reference when building new UI! 🎯**
