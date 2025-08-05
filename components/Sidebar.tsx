'use client';

import { useState } from 'react';
import { Video, Progress } from '@/types';
import { sortVideosByOrder } from '@/lib/utils';

interface SidebarProps {
  videos: Video[];
  progress: Progress[];
  currentVideoId: string;
  onVideoSelect: (video: Video) => void;
  studyPlanTitle: string;
}

export function Sidebar({ videos, progress, currentVideoId, onVideoSelect, studyPlanTitle }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const sortedVideos = sortVideosByOrder(videos);
  
  const completedCount = progress.filter(p => p.completed).length;
  const totalCount = videos.length;
  const progressPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const getVideoProgress = (videoId: string) => {
    return progress.find(p => p.video_id === videoId);
  };

  const isCurrentVideo = (videoId: string) => videoId === currentVideoId;

  return (
    <div className={`bg-[#1a1a1a] border-r border-[#1a1a1a] transition-all duration-300 flex flex-col h-full ${
      isCollapsed ? 'w-16' : 'w-80'
    }`}>
      <div className="p-4 border-b border-[#1a1a1a]">
        <div className="flex items-center justify-between">
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-semibold text-[#ffffff] truncate">
                {studyPlanTitle}
              </h2>
              <p className="text-sm text-[#cccccc]">
                {completedCount} of {totalCount} videos completed
              </p>
            </div>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-2 rounded-lg hover:bg-[#222222] transition-colors"
          >
            {isCollapsed ? '→' : '←'}
          </button>
        </div>

        {!isCollapsed && (
          <div className="mt-3">
                            <div className="flex justify-between text-xs text-[#888888] mb-1">
              <span>Progress</span>
              <span>{progressPercentage}%</span>
            </div>
                            <div className="w-full bg-[#222222] rounded-full h-2">
              <div
                className="bg-green-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto min-h-0 scrollbar-auto-hide">
        <div className="p-2">
          {sortedVideos.map((video, index) => {
            const videoProgress = getVideoProgress(video.id);
            const isCompleted = videoProgress?.completed || false;
            const isCurrent = isCurrentVideo(video.id);

            return (
              <div
                key={video.id}
                onClick={() => onVideoSelect(video)}
                className={`p-3 rounded-lg cursor-pointer transition-colors mb-2 ${
                  isCurrent
                    ? 'bg-blue-900/20 border border-blue-700'
                    : 'hover:bg-[#222222]'
                }`}
              >
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center">
                    {isCompleted ? (
                      <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs">✓</span>
                      </div>
                    ) : (
                      <div className="w-5 h-5 bg-[#222222] rounded-full flex items-center justify-center">
                        <span className="text-[#cccccc] text-xs">{index + 1}</span>
                      </div>
                    )}
                  </div>

                  {!isCollapsed && (
                    <div className="flex-1 min-w-0">
                      <h3 className={`text-sm font-medium truncate ${
                        isCurrent ? 'text-blue-400' : 'text-[#ffffff]'
                      }`}>
                        {video.title}
                      </h3>
                      {video.duration && (
                        <p className="text-xs text-[#888888] mt-1">
                          {video.duration}
                        </p>
                      )}
                                             {videoProgress && !isCompleted && (
                         <div className="mt-1">
                           <div className="w-full bg-[#222222] rounded-full h-1">
                             <div
                               className="bg-blue-500 h-1 rounded-full"
                               style={{
                                 width: `${(() => {
                                   if (!video.duration) return 0;
                                   const durationParts = video.duration.split(':');
                                   if (durationParts.length !== 2) return 0;
                                   
                                   const minutes = parseInt(durationParts[0]) || 0;
                                   const seconds = parseInt(durationParts[1]) || 0;
                                   const totalDurationSeconds = minutes * 60 + seconds;
                                   
                                   if (totalDurationSeconds <= 0) return 0;
                                   
                                   const progressPercent = (videoProgress.watched_seconds / totalDurationSeconds) * 100;
                                   return Math.min(Math.max(progressPercent, 0), 100);
                                 })()}%`
                               }}
                             />
                           </div>
                         </div>
                       )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
} 