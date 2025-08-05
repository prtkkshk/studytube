# StudyTube Setup Guide

Follow these steps to set up StudyTube on your local machine.

## 1. Environment Variables

Create a `.env.local` file in the root directory with the following variables:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# YouTube Data API
NEXT_PUBLIC_YOUTUBE_API_KEY=your_youtube_api_key
```

### Getting Supabase Credentials

1. Go to [supabase.com](https://supabase.com) and create an account
2. Create a new project
3. Go to Settings > API
4. Copy the Project URL and anon public key

### Getting YouTube API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the YouTube Data API v3
4. Go to Credentials > Create Credentials > API Key
5. Copy the API key

## 2. Database Setup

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

## 3. Install Dependencies

```bash
npm install
```

## 4. Run the Development Server

```bash
npm run dev
```

## 5. Open the Application

Navigate to [http://localhost:3000](http://localhost:3000) in your browser.

## Troubleshooting

### Common Issues

1. **Supabase Connection Error**: Make sure your environment variables are correct and the database tables are created.

2. **YouTube API Error**: Ensure the YouTube Data API v3 is enabled and your API key is valid.

3. **Authentication Issues**: Check that Row Level Security (RLS) policies are properly set up in Supabase.

4. **Build Errors**: Make sure all dependencies are installed and TypeScript types are correct.

### Getting Help

If you encounter any issues, please check:
- The console for error messages
- The Network tab in browser dev tools
- The Supabase dashboard for database errors 