# Notes Feature Documentation

## Overview
The StudyTube application now includes a comprehensive note-taking feature that allows users to take timestamped notes while watching videos. This feature enhances the learning experience by enabling users to capture important moments and insights at specific points in videos.

## Features

### 1. Timestamped Notes
- **Automatic Timestamping**: Notes are automatically saved with the current video timestamp
- **Click to Seek**: Click on any note's timestamp to jump to that moment in the video
- **Real-time Display**: Current video time is displayed in the notes panel

### 2. Note Management
- **Add Notes**: Type notes in the textarea and press Enter to save
- **Edit Notes**: Click the "Edit" button to modify existing notes
- **Delete Notes**: Remove notes you no longer need
- **Multi-line Support**: Use Shift+Enter for new lines in notes

### 3. User Interface
- **Clean Design**: Notes are displayed in a scrollable list with timestamps
- **Visual Indicators**: Notes show creation date and edit status
- **Responsive Layout**: Notes panel adapts to different screen sizes

## Database Schema

### Notes Table
```sql
CREATE TABLE notes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  video_id UUID REFERENCES videos(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  timestamp_seconds INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Security
- **Row Level Security (RLS)**: Users can only access their own notes
- **Cascade Deletion**: Notes are automatically deleted when videos or users are removed

## Usage Instructions

### Taking Notes
1. Navigate to a study plan and select a video
2. Start playing the video
3. When you want to take a note, type in the notes textarea
4. Press Enter to save the note at the current timestamp
5. Use Shift+Enter for multi-line notes

### Managing Notes
1. **View Notes**: All notes for the current video are displayed in chronological order
2. **Edit Notes**: Click the "Edit" button next to any note
3. **Save Changes**: Press Enter or click "Save" to update the note
4. **Cancel Changes**: Press Escape or click "Cancel" to discard changes
5. **Delete Notes**: Click the "Delete" button to remove a note

### Navigation
- **Jump to Timestamp**: Click on any note's timestamp button to seek to that moment
- **Scroll Through Notes**: Use the scrollable notes list to browse all notes

## Technical Implementation

### Components
- **Notes.tsx**: Main notes component with CRUD operations
- **NoteItem.tsx**: Individual note display and editing component
- **YouTubePlayer.tsx**: Enhanced with time tracking for notes

### Key Functions
- `addNote()`: Creates new notes with current timestamp
- `updateNote()`: Modifies existing note content
- `deleteNote()`: Removes notes from database
- `handleNoteClick()`: Seeks video to note timestamp

### Data Flow
1. User types note content
2. Component captures current video time
3. Note is saved to Supabase with timestamp
4. Notes list is updated in real-time
5. Notes are displayed with clickable timestamps

## Future Enhancements

### Planned Features
- **Note Categories**: Organize notes by topics or themes
- **Note Export**: Export notes to PDF or text files
- **Note Sharing**: Share notes with other users
- **Rich Text**: Support for formatting and links in notes
- **Note Search**: Search through note content
- **Bulk Operations**: Select and manage multiple notes at once

### Technical Improvements
- **Real-time Sync**: Live updates when notes are modified
- **Offline Support**: Cache notes for offline viewing
- **Keyboard Shortcuts**: Quick note-taking with hotkeys
- **Voice Notes**: Audio note recording capability

## Setup Instructions

### Database Setup
Run the following SQL in your Supabase database:

```sql
-- Add notes table to existing database
CREATE TABLE IF NOT EXISTS notes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  video_id UUID REFERENCES videos(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  timestamp_seconds INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on notes table
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;

-- Create RLS Policy for notes
CREATE POLICY "Users can manage their own notes" ON notes
  FOR ALL USING (auth.uid() = user_id);
```

### Application Setup
1. Ensure the Notes component is imported and used in the plan page
2. Update TypeScript types to include the Note interface
3. Verify Supabase client configuration includes notes table types

## Troubleshooting

### Common Issues
1. **Notes not saving**: Check user authentication and RLS policies
2. **Timestamps not accurate**: Verify video player time tracking
3. **Notes not loading**: Check database connection and query permissions

### Debug Steps
1. Check browser console for error messages
2. Verify Supabase connection and authentication
3. Test database queries directly in Supabase dashboard
4. Ensure all required environment variables are set 