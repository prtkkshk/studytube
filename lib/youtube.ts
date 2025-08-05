import { YouTubeVideoData, YouTubePlaylistData } from '@/types';

const YOUTUBE_API_KEY = process.env.NEXT_PUBLIC_YOUTUBE_API_KEY;

export function extractVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /youtube\.com\/v\/([^&\n?#]+)/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      return match[1];
    }
  }

  return null;
}

export function extractPlaylistId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/playlist\?list=|youtube\.com\/watch\?.*&list=)([^&\n?#]+)/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      return match[1];
    }
  }

  return null;
}

export function isPlaylistUrl(url: string): boolean {
  return extractPlaylistId(url) !== null;
}

export function isVideoUrl(url: string): boolean {
  return extractVideoId(url) !== null;
}

export async function getVideoData(videoId: string): Promise<YouTubeVideoData | null> {
  if (!YOUTUBE_API_KEY) {
    console.error('YouTube API key not found');
    return null;
  }

  try {
    const response = await fetch(
      `https://www.googleapis.com/youtube/v3/videos?id=${videoId}&part=snippet,contentDetails&key=${YOUTUBE_API_KEY}`
    );

    if (!response.ok) {
      throw new Error(`YouTube API error: ${response.status}`);
    }

    const data = await response.json();

    if (!data.items || data.items.length === 0) {
      return null;
    }

    const video = data.items[0];
    const duration = parseDuration(video.contentDetails.duration);

    return {
      id: video.id,
      title: video.snippet.title,
      thumbnail: video.snippet.thumbnails.high.url,
      duration: formatDuration(duration),
      duration_seconds: duration,
    };
  } catch (error) {
    console.error('Error fetching video data:', error);
    return null;
  }
}

export async function getPlaylistData(playlistId: string): Promise<YouTubePlaylistData | null> {
  if (!YOUTUBE_API_KEY) {
    console.error('YouTube API key not found');
    return null;
  }

  try {
    // First, get playlist details
    const playlistResponse = await fetch(
      `https://www.googleapis.com/youtube/v3/playlists?id=${playlistId}&part=snippet&key=${YOUTUBE_API_KEY}`
    );

    if (!playlistResponse.ok) {
      throw new Error(`YouTube API error: ${playlistResponse.status}`);
    }

    const playlistData = await playlistResponse.json();

    if (!playlistData.items || playlistData.items.length === 0) {
      return null;
    }

    const playlist = playlistData.items[0];

    // Then, get playlist items (videos)
    const itemsResponse = await fetch(
      `https://www.googleapis.com/youtube/v3/playlistItems?playlistId=${playlistId}&part=snippet,contentDetails&maxResults=50&key=${YOUTUBE_API_KEY}`
    );

    if (!itemsResponse.ok) {
      throw new Error(`YouTube API error: ${itemsResponse.status}`);
    }

    const itemsData = await itemsResponse.json();

    const videos: YouTubeVideoData[] = [];
    
    if (itemsData.items) {
      for (const item of itemsData.items) {
        const videoId = item.contentDetails.videoId;
        const videoData = await getVideoData(videoId);
        if (videoData) {
          videos.push(videoData);
        }
      }
    }

    return {
      id: playlist.id,
      title: playlist.snippet.title,
      description: playlist.snippet.description,
      thumbnail: playlist.snippet.thumbnails.high.url,
      videoCount: videos.length,
      videos,
    };
  } catch (error) {
    console.error('Error fetching playlist data:', error);
    return null;
  }
}

function parseDuration(duration: string): number {
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;

  const hours = parseInt(match[1] || '0');
  const minutes = parseInt(match[2] || '0');
  const seconds = parseInt(match[3] || '0');

  return hours * 3600 + minutes * 60 + seconds;
}

function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  } else {
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }
}

export function validateYouTubeUrl(url: string): boolean {
  const videoId = extractVideoId(url);
  return videoId !== null;
} 