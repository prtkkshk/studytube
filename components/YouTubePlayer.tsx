'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Video, Progress } from '@/types';
import { supabase } from '@/lib/supabase';
import { useSupabase } from './SupabaseProvider';

interface YouTubePlayerProps {
  video: Video;
  onVideoEnd?: () => void;
  onProgressUpdate?: (progress: Progress) => void;
  initialProgress?: Progress;
  onTimeUpdate?: (currentTime: number) => void;
}

export function YouTubePlayer({ video, onVideoEnd, onProgressUpdate, initialProgress, onTimeUpdate }: YouTubePlayerProps) {
  const { user } = useSupabase();
  const playerRef = useRef<HTMLIFrameElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [progress, setProgress] = useState<Progress | null>(initialProgress || null);
  const [embedError, setEmbedError] = useState(false);
  const [manualProgress, setManualProgress] = useState(0);

  useEffect(() => {
    // Load initial progress
    if (initialProgress) {
      setProgress(initialProgress);
      setCurrentTime(initialProgress.watched_seconds);
    }
  }, [initialProgress]);

  useEffect(() => {
    // Save progress periodically
    const interval = setInterval(() => {
      if (isPlaying && user) {
        saveProgress();
      }
    }, 5000); // Save every 5 seconds

    return () => clearInterval(interval);
  }, [isPlaying, currentTime, user]);

  const saveProgress = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('progress')
        .upsert({
          user_id: user.id,
          video_id: video.id,
          watched_seconds: currentTime,
          completed: currentTime >= duration * 0.9, // Mark as completed if watched 90%
          last_watched_at: new Date().toISOString(),
        }, {
          onConflict: 'user_id,video_id'
        })
        .select()
        .single();

      if (error) throw error;

      if (data) {
        setProgress(data);
        onProgressUpdate?.(data);
      }
    } catch (error) {
      console.error('Error saving progress:', error);
    }
  };

  const handleMarkAsDone = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('progress')
        .upsert({
          user_id: user.id,
          video_id: video.id,
          watched_seconds: duration,
          completed: true,
          last_watched_at: new Date().toISOString(),
        }, {
          onConflict: 'user_id,video_id'
        })
        .select()
        .single();

      if (error) throw error;

      if (data) {
        setProgress(data);
        onProgressUpdate?.(data);
        onVideoEnd?.();
      }
    } catch (error) {
      console.error('Error marking video as done:', error);
    }
  };

  const handlePlayerReady = () => {
    // YouTube iframe API would be used here in a full implementation
    // For now, we'll simulate the player events
    setIsPlaying(true);
    setEmbedError(false);
  };

  const handlePlayerError = () => {
    setEmbedError(true);
    setIsPlaying(false);
  };

  const handlePlayerStateChange = (event: { data: number }) => {
    // Handle player state changes (playing, paused, ended, etc.)
    if (event.data === 1) { // Playing
      setIsPlaying(true);
    } else if (event.data === 2) { // Paused
      setIsPlaying(false);
    } else if (event.data === 0) { // Ended
      setIsPlaying(false);
      onVideoEnd?.();
    }
  };

  const handleTimeUpdate = (event: { target: { getCurrentTime: () => number; getDuration: () => number } }) => {
    const newCurrentTime = event.target.getCurrentTime();
    setCurrentTime(newCurrentTime);
    setDuration(event.target.getDuration());
    onTimeUpdate?.(newCurrentTime);
  };

  return (
    <div className="space-y-4">
      <div className="relative aspect-video bg-black rounded-xl overflow-hidden">
        {embedError ? (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gray-900 text-white p-6">
            <div className="text-center space-y-4">
              <div className="text-6xl mb-4">📺</div>
              <h3 className="text-xl font-semibold">Video Unavailable</h3>
              <p className="text-gray-300 max-w-md">
                This video cannot be played here because the owner has disabled embedding on external websites.
              </p>
              <div className="space-y-3 mt-6">
                <a
                  href={`https://www.youtube.com/watch?v=${video.video_id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                >
                  Watch on YouTube
                </a>
                <div className="text-sm text-gray-400">
                  You can still take notes and track progress manually
                </div>
              </div>
            </div>
          </div>
        ) : (
          <iframe
            ref={playerRef}
            src={`https://www.youtube.com/embed/${video.video_id}?enablejsapi=1&origin=${window.location.origin}`}
            title={video.title}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            onLoad={handlePlayerReady}
            onError={handlePlayerError}
          />
        )}
      </div>

      <div className="space-y-3">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{video.title}</h2>
        
        {video.duration && (
          <div className="flex items-center justify-between text-sm text-gray-600 dark:text-[#cccccc]">
            <span>Duration: {video.duration}</span>
            <span>Progress: {duration > 0 ? Math.round((currentTime / duration) * 100) : 0}%</span>
          </div>
        )}

        <div className="flex items-center space-x-3">
          <button
            onClick={handleMarkAsDone}
            className="btn-primary"
          >
            Mark as Done
          </button>
          
          {progress?.completed && (
            <span className="text-green-600 font-medium text-sm">
              ✓ Completed
            </span>
          )}
        </div>

        {embedError && (
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
            <h4 className="font-medium text-yellow-800 dark:text-yellow-200 mb-2">
              Manual Progress Tracking
            </h4>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <label className="text-sm text-yellow-700 dark:text-yellow-300">
                  Current time (seconds):
                </label>
                <input
                  type="number"
                  min="0"
                  value={manualProgress}
                  onChange={(e: { target: HTMLInputElement }) => setManualProgress(parseInt(e.target.value) || 0)}
                  className="w-20 px-2 py-1 text-sm border border-yellow-300 dark:border-yellow-700 rounded bg-white dark:bg-[#111111] text-gray-900 dark:text-[#ffffff]"
                />
                <button
                  onClick={() => {
                    setCurrentTime(manualProgress);
                    saveProgress();
                  }}
                  className="text-xs bg-yellow-600 hover:bg-yellow-700 text-white px-3 py-1 rounded"
                >
                  Update Progress
                </button>
              </div>
              <p className="text-xs text-yellow-600 dark:text-yellow-400">
                Since the video can't be embedded, you can manually update your progress while watching on YouTube.
              </p>
            </div>
          </div>
        )}

        {progress && (
          <div className="text-sm text-gray-600 dark:text-[#888888]">
            Last watched: {new Date(progress.last_watched_at).toLocaleDateString()}
          </div>
        )}
      </div>
    </div>
  );
} 