'use client';

import { useState, useEffect } from 'react';
import { Video, YouTubeVideoData, DraggableVideo } from '@/types';
import { getVideoData, extractVideoId, validateYouTubeUrl } from '@/lib/youtube';

interface VideoInputItemProps {
  video?: Video;
  onSave: (video: DraggableVideo) => void;
  onDelete?: () => void;
  onEdit?: () => void;
  isEditing?: boolean;
}

export function VideoInputItem({ video, onSave, onDelete, onEdit, isEditing = false }: VideoInputItemProps) {
  const [url, setUrl] = useState(video?.video_url || '');
  const [title, setTitle] = useState(video?.title || '');
  const [duration, setDuration] = useState(video?.duration || '');
  const [thumbnailUrl, setThumbnailUrl] = useState(video?.thumbnail_url || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleUrlChange = async (newUrl: string) => {
    setUrl(newUrl);
    setError('');

    if (validateYouTubeUrl(newUrl)) {
      setLoading(true);
      const videoId = extractVideoId(newUrl);
      
      if (videoId) {
        const videoData = await getVideoData(videoId);
        if (videoData) {
          setTitle(videoData.title);
          setDuration(videoData.duration);
          setThumbnailUrl(videoData.thumbnail);
        } else {
          setError('Could not fetch video data. Please check the URL.');
        }
      }
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (!url || !title) {
      setError('Please provide a valid YouTube URL and title.');
      return;
    }

    const videoId = extractVideoId(url);
    if (!videoId) {
      setError('Invalid YouTube URL.');
      return;
    }

    onSave({
      tempId: `temp-${Date.now()}`,
      video_url: url,
      video_id: videoId,
      title,
      thumbnail_url: thumbnailUrl,
      duration,
      order_index: video?.order_index || 0,
    });

    // Reset form if not editing
    if (!isEditing) {
      setUrl('');
      setTitle('');
      setDuration('');
      setThumbnailUrl('');
    }
  };

  return (
    <div className="border border-[#1a1a1a] rounded-xl p-4 space-y-4 bg-[#111111]">
      <div className="flex items-start space-x-3">
        <div className="flex-1 space-y-3">
          <div>
            <label className="block text-sm font-medium text-[#cccccc] mb-1">
              YouTube URL
            </label>
            <input
              type="url"
              value={url}
              onChange={(e) => handleUrlChange(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="input-field w-full"
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#cccccc] mb-1">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Video title"
              className="input-field w-full"
              disabled={loading}
            />
          </div>

          {duration && (
            <div className="flex items-center space-x-4 text-sm text-[#888888]">
              <span>Duration: {duration}</span>
            </div>
          )}
        </div>

        {thumbnailUrl && (
          <div className="w-24 h-16 relative rounded-lg overflow-hidden bg-[#1a1a1a]">
            <img
              src={thumbnailUrl}
              alt="Video thumbnail"
              className="w-full h-full object-cover"
            />
          </div>
        )}
      </div>

      {error && (
        <div className="text-red-400 text-sm">{error}</div>
      )}

      {loading && (
        <div className="text-blue-400 text-sm">Loading video data...</div>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              className="btn-secondary text-sm"
            >
              Edit
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="text-red-400 hover:text-red-300 text-sm font-medium"
            >
              Delete
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={loading || !url || !title}
          className="btn-primary text-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isEditing ? 'Update' : 'Add Video'}
        </button>
      </div>
    </div>
  );
} 