import { Video, Progress } from '@/types';

export function calculatePlanProgress(videos: Video[], progress: Progress[]): {
  completed: number;
  total: number;
  percentage: number;
} {
  const total = videos.length;
  const completed = progress.filter(p => p.completed).length;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  return { completed, total, percentage };
}

export function calculateTotalDuration(videos: Video[]): string {
  const totalSeconds = videos.reduce((acc, video) => {
    if (video.duration) {
      const parts = video.duration.split(':').map(Number);
      if (parts.length === 2) {
        return acc + parts[0] * 60 + parts[1];
      } else if (parts.length === 3) {
        return acc + parts[0] * 3600 + parts[1] * 60 + parts[2];
      }
    }
    return acc;
  }, 0);

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  } else {
    return `${minutes}m`;
  }
}

export function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  } else {
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }
}

export function classNames(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function getThumbnailUrl(videos: Video[]): string {
  const firstVideo = videos.find(v => v.thumbnail_url);
  return firstVideo?.thumbnail_url || '/default-thumbnail.jpg';
}

export function sortVideosByOrder(videos: Video[]): Video[] {
  return [...videos].sort((a, b) => a.order_index - b.order_index);
} 