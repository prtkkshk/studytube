export interface StudyPlan {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  created_at: string;
  updated_at: string;
  videos?: Video[];
  progress?: Progress[];
}

export interface Video {
  id: string;
  study_plan_id: string;
  video_url: string;
  video_id: string;
  title: string;
  thumbnail_url?: string;
  duration?: string;
  order_index: number;
  created_at: string;
}

export interface Progress {
  id: string;
  user_id: string;
  video_id: string;
  completed: boolean;
  watched_seconds: number;
  last_watched_at: string;
}

export interface Note {
  id: string;
  user_id: string;
  video_id: string;
  content: string;
  timestamp_seconds: number;
  created_at: string;
  updated_at: string;
}

export interface StudySession {
  id: string;
  user_id: string;
  study_plan_id: string;
  started_at: string;
  ended_at?: string;
  duration_seconds: number;
  paused_seconds: number;
  pause_count: number;
}

export interface YouTubeVideoData {
  id: string;
  title: string;
  thumbnail: string;
  duration: string;
  duration_seconds: number;
}

export interface YouTubePlaylistData {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  videoCount: number;
  videos: YouTubeVideoData[];
}

export interface User {
  id: string;
  email: string;
  created_at: string;
}

export interface DraggableVideo extends Omit<Video, 'id' | 'study_plan_id' | 'created_at'> {
  tempId: string; // For drag and drop identification
} 