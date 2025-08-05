# Build Complete YouTube Study Planner App

## Tech Stack
- **Framework**: Next.js 14 (App Router)
- **Database**: Supabase (Auth + Database)
- **Styling**: Tailwind CSS
- **YouTube API**: Key `AIzaSyA3ZpsMgLq-p7Q_w-sDWWpimtGqR6URF58`

## Complete File Structure
```
app/
├─ layout.tsx                 # Root layout with Supabase provider
├─ page.tsx                   # Home page (study plans grid)
├─ login/
│  └─ page.tsx               # Auth page (login/signup)
├─ create/
│  └─ page.tsx               # Create new study plan
├─ plan/
│  └─ [id]/
│     └─ page.tsx            # Study plan player page
├─ not-found.tsx             # Custom 404
└─ globals.css               # Tailwind imports

components/
├─ StudyPlanCard.tsx         # Home page plan cards
├─ VideoInputItem.tsx        # YouTube link input with metadata
├─ YouTubePlayer.tsx         # Embedded YouTube player
├─ Sidebar.tsx               # Collapsible video playlist
├─ ProgressBar.tsx           # Progress visualization
├─ StudyTimer.tsx            # Session timer component
└─ Header.tsx                # Navigation header

lib/
├─ supabase.ts               # Supabase client config
├─ utils.ts                  # Helper functions
└─ youtube.ts                # YouTube API integration

types/
└─ index.ts                  # TypeScript definitions
```

## Database Schema (Supabase)
```sql
-- Enable RLS on all tables
ALTER TABLE study_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_sessions ENABLE ROW LEVEL SECURITY;

-- study_plans table
CREATE TABLE study_plans (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- videos table
CREATE TABLE videos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  study_plan_id UUID REFERENCES study_plans(id) ON DELETE CASCADE,
  video_url TEXT NOT NULL,
  video_id TEXT NOT NULL,
  title TEXT NOT NULL,
  thumbnail_url TEXT,
  duration TEXT,
  order_index INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- progress table
CREATE TABLE progress (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  video_id UUID REFERENCES videos(id) ON DELETE CASCADE,
  completed BOOLEAN DEFAULT FALSE,
  watched_seconds INTEGER DEFAULT 0,
  last_watched_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, video_id)
);

-- study_sessions table
CREATE TABLE study_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  study_plan_id UUID REFERENCES study_plans(id) ON DELETE CASCADE,
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  ended_at TIMESTAMP WITH TIME ZONE,
  duration_seconds INTEGER DEFAULT 0
);

-- RLS Policies
CREATE POLICY "Users can manage their own study plans" ON study_plans
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage videos in their plans" ON videos
  FOR ALL USING (EXISTS (
    SELECT 1 FROM study_plans WHERE study_plans.id = videos.study_plan_id 
    AND study_plans.user_id = auth.uid()
  ));

CREATE POLICY "Users can manage their own progress" ON progress
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own sessions" ON study_sessions
  FOR ALL USING (auth.uid() = user_id);
```

## Detailed Page Layouts

### 1. Home Page (`/`)
```tsx
Layout Structure:
┌─────────────────────────────────────┐
│ Header: Logo | Profile + Logout     │
├─────────────────────────────────────┤
│ Title: "My Study Plans"             │
│ Button: "+ Create New Study Plan"   │
├─────────────────────────────────────┤
│ Grid Layout (2-3 columns):          │
│ ┌─────────┐ ┌─────────┐ ┌─────────┐ │
│ │ Plan 1  │ │ Plan 2  │ │ Plan 3  │ │
│ │ Card    │ │ Card    │ │ Card    │ │
│ └─────────┘ └─────────┘ └─────────┘ │
│ ┌─────────┐ ┌─────────┐             │
│ │ Plan 4  │ │ Plan 5  │             │
│ │ Card    │ │ Card    │             │
│ └─────────┘ └─────────┘             │
└─────────────────────────────────────┘

StudyPlanCard Contents:
- Thumbnail (first video or default image)
- Plan title (text-xl font-semibold)
- Description (2 lines max, text-sm text-gray-600)
- Progress bar with "X of Y videos completed"
- Duration "Total: Xh Ym"
- "Open Plan" button
```

### 2. Create Plan Page (`/create`)
```tsx
Layout Structure:
┌─────────────────────────────────────┐
│ Header: Logo | Back to Home         │
├─────────────────────────────────────┤
│ Title: "Create New Study Plan"      │
├─────────────────────────────────────┤
│ Form:                               │
│ ┌─────────────────────────────────┐ │
│ │ Plan Title: [input field]       │ │
│ │ Description: [textarea]         │ │
│ │ Tags: [optional input]          │ │
│ └─────────────────────────────────┘ │
├─────────────────────────────────────┤
│ YouTube Videos Section:             │
│ ┌─────────────────────────────────┐ │
│ │ Add Video: [URL input] [+Add]   │ │
│ └─────────────────────────────────┘ │
│ Video List (drag-and-drop):         │
│ ┌─────────────────────────────────┐ │
│ │ ≡ Video 1 Title [Edit] [Delete] │ │
│ │   Duration: 10:30               │ │
│ └─────────────────────────────────┘ │
│ ┌─────────────────────────────────┐ │
│ │ ≡ Video 2 Title [Edit] [Delete] │ │
│ │   Duration: 15:45               │ │
│ └─────────────────────────────────┘ │
├─────────────────────────────────────┤
│ [Cancel] [Save Study Plan]          │
└─────────────────────────────────────┘
```

### 3. Study Player Page (`/plan/[id]`)
```tsx
Layout Structure:
┌─────────────────────────────────────────────────────────┐
│ Header: Logo | Plan Title | Back to Home               │
├─────────────────┬───────────────────────────────────────┤
│ Sidebar (25%)   │ Main Player Area (75%)                │
│ ┌─────────────┐ │ ┌───────────────────────────────────┐ │
│ │ Video List  │ │ │ YouTube Player (16:9 aspect)      │ │
│ │ ✓ Video 1   │ │ │                                   │ │
│ │ ▶ Video 2   │ │ │                                   │ │
│ │   Video 3   │ │ │                                   │ │
│ │   Video 4   │ │ └───────────────────────────────────┘ │
│ │             │ │ Current Video Title                   │
│ │ Progress:   │ │ ┌───────────────────────────────────┐ │
│ │ 2/4 Videos  │ │ │ Description (collapsible)         │ │
│ │ [██████░░░] │ │ └───────────────────────────────────┘ │
│ │             │ │ Controls:                             │
│ │ Session:    │ │ [◀ Previous] [Mark Done] [Next ▶]    │
│ │ ⏱ 25:30    │ │ Study Timer: ⏱ 25:30 [Start/Stop]   │
│ └─────────────┘ │ ┌───────────────────────────────────┐ │
│                 │ │ Notes Section (localStorage)       │ │
│                 │ │ [Text area for notes]             │ │
│                 │ └───────────────────────────────────┘ │
└─────────────────┴───────────────────────────────────────┘
```

## Core Components Implementation

### StudyPlanCard.tsx
```tsx
Features:
- Thumbnail display (first video or default)
- Title, description, progress bar
- Click to navigate to /plan/[id]
- Hover effects with shadow-lg
- Responsive design
```

### YouTubePlayer.tsx
```tsx
Features:
- Embedded YouTube iframe
- Auto-play next video on completion
- Save progress (watched seconds)
- Resume from last position
- Controls for mark as done
```

### Sidebar.tsx
```tsx
Features:
- Collapsible on mobile
- Video list with checkmarks
- Current video highlight
- Click to jump to video
- Progress indicator
- Study session timer
```

### VideoInputItem.tsx
```tsx
Features:
- YouTube URL validation
- Auto-fetch metadata (title, duration, thumbnail)
- Drag handle for reordering
- Edit/delete buttons
- Loading states
```

## Design System (Tailwind CSS)

### Color Palette
```css
Primary: blue-600, blue-700
Secondary: gray-100, gray-200, gray-300
Text: gray-900, gray-600, gray-400
Success: green-500
Background: white, gray-50
```

### Component Styles
```css
Cards: bg-white rounded-2xl shadow-md p-6 hover:shadow-lg
Buttons: px-4 py-2 rounded-xl font-medium
Primary Button: bg-blue-600 text-white hover:bg-blue-700
Secondary Button: bg-gray-100 text-gray-700 hover:bg-gray-200
Input Fields: border border-gray-300 rounded-xl px-4 py-2
```

### Responsive Breakpoints
```css
Mobile: Default (single column)
Tablet: md: (2 columns for cards)
Desktop: lg: (3 columns for cards, sidebar layout)
```

## Key Features Implementation

### YouTube Integration
- Parse video ID from URLs (youtube.com/watch?v=, youtu.be/)
- Fetch metadata using YouTube Data API v3
- Extract title, duration, thumbnail_url
- Validate video accessibility

### Progress Tracking
- Store completed status per video per user
- Track watched seconds for resume functionality
- Calculate overall plan progress
- Study session timing

### Authentication Flow
- Supabase Auth with email/password
- Protected routes middleware
- User session management
- Redirect logic for auth states

### Data Management
- CRUD operations for study plans
- Video ordering with drag-and-drop
- Real-time progress updates
- Error handling and loading states

## Environment Variables
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_YOUTUBE_API_KEY=AIzaSyA3ZpsMgLq-p7Q_w-sDWWpimtGqR6URF58
```

## Required npm packages
```json
{
  "dependencies": {
    "next": "^14.0.0",
    "react": "^18.0.0",
    "@supabase/supabase-js": "^2.0.0",
    "@supabase/auth-helpers-nextjs": "^0.8.0",
    "tailwindcss": "^3.0.0",
    "@types/node": "^20.0.0",
    "typescript": "^5.0.0"
  }
}
```

Build a complete, production-ready app with all features, proper error handling, loading states, and responsive design. Include TypeScript types for all data structures.