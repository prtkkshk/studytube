import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Check if environment variables are set
if (!supabaseUrl || supabaseUrl === 'your_supabase_project_url') {
  console.error('❌ NEXT_PUBLIC_SUPABASE_URL is not set. Please create a .env.local file with your Supabase credentials.');
}

if (!supabaseAnonKey || supabaseAnonKey === 'your_supabase_anon_key') {
  console.error('❌ NEXT_PUBLIC_SUPABASE_ANON_KEY is not set. Please create a .env.local file with your Supabase credentials.');
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key'
);

export type Database = {
  public: {
    Tables: {
      study_plans: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          description?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          description?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      videos: {
        Row: {
          id: string;
          study_plan_id: string;
          video_url: string;
          video_id: string;
          title: string;
          thumbnail_url: string | null;
          duration: string | null;
          order_index: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          study_plan_id: string;
          video_url: string;
          video_id: string;
          title: string;
          thumbnail_url?: string | null;
          duration?: string | null;
          order_index: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          study_plan_id?: string;
          video_url?: string;
          video_id?: string;
          title?: string;
          thumbnail_url?: string | null;
          duration?: string | null;
          order_index?: number;
          created_at?: string;
        };
      };
      progress: {
        Row: {
          id: string;
          user_id: string;
          video_id: string;
          completed: boolean;
          watched_seconds: number;
          last_watched_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          video_id: string;
          completed?: boolean;
          watched_seconds?: number;
          last_watched_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          video_id?: string;
          completed?: boolean;
          watched_seconds?: number;
          last_watched_at?: string;
        };
      };
      notes: {
        Row: {
          id: string;
          user_id: string;
          video_id: string;
          content: string;
          timestamp_seconds: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          video_id: string;
          content: string;
          timestamp_seconds: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          video_id?: string;
          content?: string;
          timestamp_seconds?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      study_sessions: {
        Row: {
          id: string;
          user_id: string;
          study_plan_id: string;
          started_at: string;
          ended_at: string | null;
          duration_seconds: number;
          paused_seconds: number;
          pause_count: number;
        };
        Insert: {
          id?: string;
          user_id: string;
          study_plan_id: string;
          started_at?: string;
          ended_at?: string | null;
          duration_seconds?: number;
          paused_seconds?: number;
          pause_count?: number;
        };
        Update: {
          id?: string;
          user_id?: string;
          study_plan_id?: string;
          started_at?: string;
          ended_at?: string | null;
          duration_seconds?: number;
          paused_seconds?: number;
          pause_count?: number;
        };
      };
    };
  };
}; 