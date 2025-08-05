'use client';

import { useState } from 'react';
import { YouTubePlaylistData, YouTubeVideoData, DraggableVideo } from '@/types';
import { getPlaylistData, extractPlaylistId, isPlaylistUrl } from '@/lib/youtube';

interface PlaylistInputItemProps {
  onAddVideos: (videos: DraggableVideo[]) => void;
}

export function PlaylistInputItem({ onAddVideos }: PlaylistInputItemProps) {
  const [url, setUrl] = useState('');
  const [playlist, setPlaylist] = useState<YouTubePlaylistData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedVideos, setSelectedVideos] = useState<Set<string>>(new Set());

  const handleUrlChange = async (newUrl: string) => {
    setUrl(newUrl);
    setError('');
    setPlaylist(null);
    setSelectedVideos(new Set());

    if (isPlaylistUrl(newUrl)) {
      setLoading(true);
      const playlistId = extractPlaylistId(newUrl);
      
      if (playlistId) {
        const playlistData = await getPlaylistData(playlistId);
        if (playlistData) {
          setPlaylist(playlistData);
          // Select all videos by default
          const allVideoIds = new Set(playlistData.videos.map(v => v.id));
          setSelectedVideos(allVideoIds);
        } else {
          setError('Could not fetch playlist data. Please check the URL.');
        }
      }
      setLoading(false);
    }
  };

  const handleVideoToggle = (videoId: string) => {
    const newSelected = new Set(selectedVideos);
    if (newSelected.has(videoId)) {
      newSelected.delete(videoId);
    } else {
      newSelected.add(videoId);
    }
    setSelectedVideos(newSelected);
  };

  const handleSelectAll = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (playlist) {
      const allVideoIds = new Set(playlist.videos.map(v => v.id));
      setSelectedVideos(allVideoIds);
    }
  };

  const handleSelectNone = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedVideos(new Set());
  };

  const handleAddSelectedVideos = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!playlist) return;

    const selectedVideoData = playlist.videos.filter(v => selectedVideos.has(v.id));
    
    const draggableVideos: DraggableVideo[] = selectedVideoData.map((video, index) => ({
      tempId: `temp-${Date.now()}-${index}`,
      video_url: `https://www.youtube.com/watch?v=${video.id}`,
      video_id: video.id,
      title: video.title,
      thumbnail_url: video.thumbnail,
      duration: video.duration,
      order_index: 0, // Will be set when added to the plan
    }));

    onAddVideos(draggableVideos);
    
    // Reset form
    setUrl('');
    setPlaylist(null);
    setSelectedVideos(new Set());
  };

  return (
    <div className="border border-[#1a1a1a] rounded-xl p-4 space-y-4 bg-[#111111]">
      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-[#cccccc] mb-1">
            YouTube Playlist URL
          </label>
          <input
            type="url"
            value={url}
            onChange={(e) => handleUrlChange(e.target.value)}
            placeholder="https://www.youtube.com/playlist?list=..."
            className="input-field w-full"
            disabled={loading}
          />
        </div>

        {error && (
          <div className="text-red-400 text-sm">{error}</div>
        )}

        {loading && (
          <div className="text-blue-400 text-sm">Loading playlist data...</div>
        )}

        {playlist && (
          <div className="space-y-4">
            <div className="border border-[#1a1a1a] rounded-lg p-4 bg-[#1a1a1a]">
              <div className="flex items-start space-x-3">
                <img
                  src={playlist.thumbnail}
                  alt={playlist.title}
                  className="w-16 h-12 object-cover rounded"
                />
                <div className="flex-1">
                  <h3 className="font-medium text-[#ffffff]">{playlist.title}</h3>
                  <p className="text-sm text-[#888888] mt-1">
                    {playlist.videoCount} videos
                  </p>
                  {playlist.description && (
                    <p className="text-sm text-[#888888] mt-1 line-clamp-2">
                      {playlist.description}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-medium text-[#ffffff]">
                  Select Videos ({selectedVideos.size} of {playlist.videos.length})
                </h4>
                <div className="flex space-x-2">
                  <button
                    type="button"
                    onClick={handleSelectAll}
                    className="text-sm text-blue-400 hover:text-blue-300"
                  >
                    Select All
                  </button>
                  <button
                    type="button"
                    onClick={handleSelectNone}
                    className="text-sm text-[#888888] hover:text-[#cccccc]"
                  >
                    Select None
                  </button>
                </div>
              </div>

              <div className="max-h-64 overflow-y-auto space-y-2 scrollbar-auto-hide">
                {playlist.videos.map((video) => (
                  <div
                    key={video.id}
                    className={`flex items-center space-x-3 p-2 rounded-lg border ${
                      selectedVideos.has(video.id)
                        ? 'border-blue-400 bg-[#1a1a1a]'
                        : 'border-[#1a1a1a] bg-[#111111]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedVideos.has(video.id)}
                      onChange={() => handleVideoToggle(video.id)}
                      className="rounded border-[#1a1a1a] text-blue-600 focus:ring-blue-500 bg-[#111111]"
                    />
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      className="w-12 h-8 object-cover rounded"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#ffffff] truncate">
                        {video.title}
                      </p>
                      <p className="text-xs text-[#888888]">{video.duration}</p>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={handleAddSelectedVideos}
                disabled={selectedVideos.size === 0}
                className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Add Selected Videos ({selectedVideos.size})
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
} 