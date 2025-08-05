# StudyTube - YouTube Study Planner

A modern web application for organizing and tracking your YouTube learning journey. Create study plans, add YouTube videos, track your progress, and manage your learning sessions.

## Features

- **Study Plan Management**: Create and organize study plans with multiple YouTube videos
- **YouTube Integration**: Automatically fetch video metadata (title, duration, thumbnail) from YouTube URLs
- **Progress Tracking**: Track completion status and watch progress for each video
- **Study Sessions**: Timer functionality to track your study sessions
- **Responsive Design**: Beautiful, modern UI that works on desktop and mobile
- **Authentication**: Secure user authentication with Supabase
- **Real-time Updates**: Progress updates and session tracking

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Database**: Supabase (PostgreSQL with real-time subscriptions)
- **Authentication**: Supabase Auth
- **Styling**: Tailwind CSS
- **Language**: TypeScript
- **YouTube API**: YouTube Data API v3

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account
- YouTube Data API key

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd studytube
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
Create a `.env.local` file in the root directory:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_YOUTUBE_API_KEY=your_youtube_api_key
```

4. Set up the database:
Run the following SQL in your Supabase SQL editor:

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

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

### Creating a Study Plan

1. Sign up or log in to your account
2. Click "Create New Study Plan"
3. Enter a title and optional description
4. Add YouTube video URLs (the app will automatically fetch video metadata)
5. Save your study plan

### Studying

1. Click on any study plan from your dashboard
2. Use the sidebar to navigate between videos
3. Watch videos with the embedded YouTube player
4. Track your progress with the built-in timer
5. Take notes in the notes section
6. Mark videos as completed when finished

## Project Structure

```
studytube/
├── app/                    # Next.js app directory
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Home page
│   ├── login/             # Authentication pages
│   ├── create/            # Create study plan page
│   ├── plan/[id]/         # Study plan player page
│   └── globals.css        # Global styles
├── components/            # React components
│   ├── Header.tsx         # Navigation header
│   ├── StudyPlanCard.tsx  # Study plan cards
│   ├── VideoInputItem.tsx # Video input form
│   ├── YouTubePlayer.tsx  # Video player
│   ├── Sidebar.tsx        # Video playlist sidebar
│   ├── StudyTimer.tsx     # Study session timer
│   └── SupabaseProvider.tsx # Auth context
├── lib/                   # Utility functions
│   ├── supabase.ts        # Supabase client
│   ├── youtube.ts         # YouTube API integration
│   └── utils.ts           # Helper functions
└── types/                 # TypeScript definitions
    └── index.ts           # Type definitions
```

## API Integration

### YouTube Data API

The app uses the YouTube Data API v3 to fetch video metadata. Make sure to:

1. Enable the YouTube Data API v3 in your Google Cloud Console
2. Create an API key with appropriate restrictions
3. Add the API key to your environment variables

### Supabase

The app uses Supabase for:
- User authentication
- Database storage
- Real-time subscriptions
- Row Level Security (RLS)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

If you encounter any issues or have questions, please open an issue on GitHub. 