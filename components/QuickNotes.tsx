'use client';

import { useState } from 'react';
import { useSupabase } from '@/components/SupabaseProvider';
import { supabase } from '@/lib/supabase';
import { formatTime } from '@/lib/utils';
import { Note } from '@/types';

interface QuickNotesProps {
  videoId: string;
  currentTime: number;
  onNoteAdded?: () => void; // Add callback to notify parent when note is added
  onOptimisticNoteAdd?: (note: Note) => void; // Add callback for optimistic updates
}

export function QuickNotes({ videoId, currentTime, onNoteAdded, onOptimisticNoteAdd }: QuickNotesProps) {
  const { user } = useSupabase();
  const [newNote, setNewNote] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const addNote = async () => {
    if (!user || !videoId || !newNote.trim()) return;

    const noteContent = newNote.trim();
    const timestamp = Math.floor(currentTime);
    
    // Create optimistic note for immediate UI feedback
    const optimisticNote: Note = {
      id: `temp-${Date.now()}`, // Temporary ID
      user_id: user.id,
      video_id: videoId,
      content: noteContent,
      timestamp_seconds: timestamp,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Clear input immediately for better UX
    setNewNote('');
    
    // Add optimistic note to parent component
    onOptimisticNoteAdd?.(optimisticNote);

    try {
      setIsSaving(true);
      const { data, error } = await supabase
        .from('notes')
        .insert({
          user_id: user.id,
          video_id: videoId,
          content: noteContent,
          timestamp_seconds: timestamp,
        })
        .select()
        .single();

      if (error) throw error;
      
      // Notify parent component that a note was added successfully
      onNoteAdded?.();
    } catch (error) {
      console.error('Error adding note:', error);
      // Revert optimistic update on error
      setNewNote(noteContent); // Restore the note content
      onNoteAdded?.(); // Still trigger refresh to show error state
    } finally {
      setIsSaving(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      addNote();
    }
  };

  return (
    <div className="p-6 border-t border-[#1a1a1a]">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-[#ffffff]">Quick Notes</h3>
          <span className="text-xs text-[#888888]">
            {formatTime(Math.floor(currentTime))}
          </span>
        </div>
        
        <textarea
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Take a quick note... (Enter to save)"
          className="w-full h-20 border border-[#1a1a1a] rounded-lg p-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-[#111111] text-[#ffffff]"
          disabled={isSaving}
        />
        
        <div className="flex justify-between items-center">
          <button
            type="button"
            onClick={addNote}
            disabled={!newNote.trim() || isSaving}
            className="text-xs bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded transition-colors disabled:opacity-50"
          >
            {isSaving ? 'Saving...' : 'Save Note'}
          </button>
          <span className="text-xs text-[#888888]">
            Shift+Enter for new line
          </span>
        </div>
      </div>
    </div>
  );
} 