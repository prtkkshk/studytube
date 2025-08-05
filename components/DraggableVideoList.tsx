'use client';

import { useState } from 'react';
import { DraggableVideo } from '@/types';

interface DraggableVideoListProps {
  videos: DraggableVideo[];
  onVideosChange: (videos: DraggableVideo[]) => void;
  onDeleteVideo: (index: number) => void;
}

export function DraggableVideoList({ videos, onVideosChange, onDeleteVideo }: DraggableVideoListProps) {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const handleDragStart = (e: any, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', index.toString());
  };

  const handleDragOver = (e: any, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverIndex(index);
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = (e: any, dropIndex: number) => {
    e.preventDefault();
    
    if (draggedIndex === null || draggedIndex === dropIndex) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }

    const newVideos = [...videos];
    const draggedVideo = newVideos[draggedIndex];
    
    // Remove the dragged item
    newVideos.splice(draggedIndex, 1);
    
    // Insert at the new position
    newVideos.splice(dropIndex, 0, draggedVideo);
    
    // Update order_index for all videos
    newVideos.forEach((video, index) => {
      video.order_index = index;
    });

    onVideosChange(newVideos);
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  return (
    <div className="space-y-2">
      {videos.map((video, index) => (
        <div
          key={video.tempId}
          draggable
          onDragStart={(e: any) => handleDragStart(e, index)}
          onDragOver={(e: any) => handleDragOver(e, index)}
          onDragLeave={handleDragLeave}
          onDrop={(e: any) => handleDrop(e, index)}
          onDragEnd={handleDragEnd}
          className={`
            border border-[#1a1a1a] rounded-xl p-4 cursor-move transition-all duration-200 bg-[#111111]
            ${draggedIndex === index ? 'opacity-50 scale-95' : ''}
            ${dragOverIndex === index && draggedIndex !== index ? 'border-blue-400 bg-[#1a1a1a]' : ''}
            hover:border-[#222222] hover:bg-[#1a1a1a]
          `}
        >
          <div className="flex items-start space-x-3">
            {/* Drag Handle */}
            <div className="flex-shrink-0 w-8 h-8 bg-[#1a1a1a] rounded-lg flex items-center justify-center">
              <div className="flex flex-col space-y-1">
                <div className="w-1 h-1 bg-[#888888] rounded-full"></div>
                <div className="w-1 h-1 bg-[#888888] rounded-full"></div>
                <div className="w-1 h-1 bg-[#888888] rounded-full"></div>
              </div>
            </div>
            
            {/* Video Info */}
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-medium text-[#ffffff] truncate">
                {video.title}
              </h4>
              {video.duration && (
                <p className="text-xs text-[#888888] mt-1">
                  Duration: {video.duration}
                </p>
              )}
            </div>

            {/* Thumbnail */}
            {video.thumbnail_url && (
              <div className="flex-shrink-0 w-16 h-12 relative rounded-lg overflow-hidden bg-[#1a1a1a]">
                <img
                  src={video.thumbnail_url}
                  alt="Video thumbnail"
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {/* Remove Button */}
            <button
              type="button"
              onClick={() => onDeleteVideo(index)}
              className="text-red-400 hover:text-red-300 text-sm font-medium flex-shrink-0"
            >
              Remove
            </button>
          </div>
        </div>
      ))}
      
      {videos.length === 0 && (
        <div className="text-center py-8 text-[#888888]">
          <p>No videos added yet. Add some videos to get started!</p>
        </div>
      )}
    </div>
  );
} 