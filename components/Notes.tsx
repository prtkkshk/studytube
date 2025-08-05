'use client';

import { useState, useEffect, useCallback } from 'react';
import { Note } from '@/types';
import { supabase } from '@/lib/supabase';
import { useSupabase } from './SupabaseProvider';
import { formatTime } from '@/lib/utils';

interface NotesProps {
  videoId: string;
  currentTime: number;
  onNoteClick?: (timestamp: number) => void;
  refreshTrigger?: number; // Add this prop to trigger refresh from parent
  optimisticNote?: Note; // Add optimistic note for immediate display
}

export function Notes({ videoId, currentTime, onNoteClick, refreshTrigger, optimisticNote }: NotesProps) {
  const { user } = useSupabase();
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchNotes = useCallback(async () => {
    if (!user || !videoId) return;

    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .eq('user_id', user.id)
        .eq('video_id', videoId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setNotes(data || []);
    } catch (error) {
      console.error('Error fetching notes:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user, videoId]);

  // Fetch notes immediately when component mounts or dependencies change
  useEffect(() => {
    fetchNotes();
  }, [fetchNotes, refreshTrigger]);

  // Add optimistic note to the local state immediately for instant feedback
  useEffect(() => {
    if (optimisticNote) {
      setNotes(prev => {
        // Remove any existing optimistic note with the same temp ID pattern
        const filteredNotes = prev.filter(note => !note.id.startsWith('temp-'));
        return [optimisticNote, ...filteredNotes];
      });
    }
  }, [optimisticNote]);

  const deleteNote = async (noteId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('notes')
        .delete()
        .eq('id', noteId)
        .eq('user_id', user.id);

      if (error) throw error;

      setNotes(prev => prev.filter(note => note.id !== noteId));
    } catch (error) {
      console.error('Error deleting note:', error);
    }
  };

  const updateNote = async (noteId: string, content: string) => {
    if (!user || !content.trim()) return;

    try {
      const { error } = await supabase
        .from('notes')
        .update({
          content: content.trim(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', noteId)
        .eq('user_id', user.id);

      if (error) throw error;

      setNotes(prev => prev.map(note => 
        note.id === noteId 
          ? { ...note, content: content.trim(), updated_at: new Date().toISOString() }
          : note
      ));
    } catch (error) {
      console.error('Error updating note:', error);
    }
  };

  const handleNoteClick = (timestamp: number) => {
    onNoteClick?.(timestamp);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-[#ffffff]">Notes</h3>
        <span className="text-sm text-[#888888]">
          {formatTime(Math.floor(currentTime))}
        </span>
      </div>

      {/* Notes List */}
      <div className="space-y-3">
        {isLoading ? (
          <div className="text-center py-4">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-sm text-[#cccccc] mt-2">Loading notes...</p>
          </div>
        ) : notes.length === 0 ? (
          <div className="text-center py-4">
            <p className="text-sm text-[#888888]">No notes yet. Start taking notes while watching!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notes.map((note) => (
              <NoteItem
                key={note.id}
                note={note}
                onDelete={deleteNote}
                onUpdate={updateNote}
                onClick={handleNoteClick}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface NoteItemProps {
  note: Note;
  onDelete: (noteId: string) => void;
  onUpdate: (noteId: string, content: string) => void;
  onClick: (timestamp: number) => void;
}

function NoteItem({ note, onDelete, onUpdate, onClick }: NoteItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(note.content);

  const handleSave = () => {
    if (editContent.trim() !== note.content) {
      onUpdate(note.id, editContent);
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditContent(note.content);
    setIsEditing(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  return (
    <div className="bg-[#111111] rounded-lg p-3 border border-[#1a1a1a]">
      <div className="flex items-start justify-between mb-2">
        <button
          type="button"
          onClick={() => onClick(note.timestamp_seconds)}
          className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 px-2 py-1 rounded hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors"
        >
          {formatTime(note.timestamp_seconds)}
        </button>
        <div className="flex space-x-1">
          <button
            type="button"
            onClick={() => setIsEditing(!isEditing)}
            className="text-xs text-[#888888] hover:text-[#cccccc] p-1"
          >
            {isEditing ? 'Cancel' : 'Edit'}
          </button>
          <button
            type="button"
            onClick={() => onDelete(note.id)}
            className="text-xs text-red-500 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 p-1"
          >
            Delete
          </button>
        </div>
      </div>

      {isEditing ? (
        <div className="space-y-2">
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            onKeyPress={handleKeyPress}
            className="w-full h-20 border border-[#1a1a1a] rounded p-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-[#111111] text-[#ffffff]"
            autoFocus
          />
          <div className="flex space-x-2">
            <button
              type="button"
              onClick={handleSave}
              className="text-xs bg-green-500 text-white px-2 py-1 rounded hover:bg-green-600"
            >
              Save
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="text-xs bg-gray-500 text-white px-2 py-1 rounded hover:bg-gray-600"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <p className="text-sm text-[#cccccc] whitespace-pre-wrap">{note.content}</p>
      )}

      <div className="text-xs text-[#888888] mt-2">
        {new Date(note.created_at).toLocaleDateString()}
        {note.updated_at !== note.created_at && ' (edited)'}
      </div>
    </div>
  );
} 