-- Add pause tracking columns to existing study_sessions table
ALTER TABLE study_sessions 
ADD COLUMN IF NOT EXISTS paused_seconds INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS pause_count INTEGER DEFAULT 0; 