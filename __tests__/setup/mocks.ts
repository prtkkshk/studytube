// Mock Supabase client
export const mockSupabaseClient = {
  auth: {
    getSession: jest.fn(),
    getUser: jest.fn(),
    signUp: jest.fn(),
    signInWithPassword: jest.fn(),
    signOut: jest.fn(),
    onAuthStateChange: jest.fn(),
  },
  from: jest.fn(() => ({
    select: jest.fn().mockReturnThis(),
    insert: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    delete: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    order: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    single: jest.fn().mockReturnThis(),
    then: jest.fn().mockResolvedValue({ data: null, error: null }),
  })),
  rpc: jest.fn(),
}

// Mock YouTube API responses
export const mockYouTubeVideoData = {
  id: 'dQw4w9WgXcQ',
  title: 'Test Video Title',
  thumbnail: 'https://example.com/thumbnail.jpg',
  duration: 'PT3M30S',
  duration_seconds: 210,
}

export const mockYouTubePlaylistData = {
  id: 'PL1234567890',
  title: 'Test Playlist',
  description: 'A test playlist description',
  thumbnail: 'https://example.com/playlist-thumbnail.jpg',
  videoCount: 5,
  videos: [mockYouTubeVideoData],
}

// Mock study plan data
export const mockStudyPlan = {
  id: 'plan-1',
  user_id: 'user-1',
  title: 'Test Study Plan',
  description: 'A test study plan',
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
  videos: [
    {
      id: 'video-1',
      study_plan_id: 'plan-1',
      video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      video_id: 'dQw4w9WgXcQ',
      title: 'Test Video 1',
      thumbnail_url: 'https://example.com/thumb1.jpg',
      duration: 'PT3M30S',
      order_index: 0,
      created_at: '2024-01-01T00:00:00Z',
    },
  ],
  progress: [
    {
      id: 'progress-1',
      user_id: 'user-1',
      video_id: 'video-1',
      completed: false,
      watched_seconds: 60,
      last_watched_at: '2024-01-01T00:00:00Z',
    },
  ],
}

// Mock user data
export const mockUser = {
  id: 'user-1',
  email: 'test@example.com',
  created_at: '2024-01-01T00:00:00Z',
}

// Mock session data
export const mockSession = {
  access_token: 'mock-token',
  refresh_token: 'mock-refresh-token',
  expires_in: 3600,
  token_type: 'bearer',
  user: mockUser,
}

// Mock notes data
export const mockNote = {
  id: 'note-1',
  user_id: 'user-1',
  video_id: 'video-1',
  content: 'Test note content',
  timestamp_seconds: 30,
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
}

// Mock study session data
export const mockStudySession = {
  id: 'session-1',
  user_id: 'user-1',
  study_plan_id: 'plan-1',
  started_at: '2024-01-01T00:00:00Z',
  ended_at: '2024-01-01T01:00:00Z',
  duration_seconds: 3600,
  paused_seconds: 300,
  pause_count: 2,
}

// Mock fetch responses
export const mockFetchResponses = {
  youtubeVideo: {
    ok: true,
    json: () => Promise.resolve({
      items: [{
        id: 'dQw4w9WgXcQ',
        snippet: {
          title: 'Test Video Title',
          thumbnails: {
            medium: { url: 'https://example.com/thumbnail.jpg' }
          }
        },
        contentDetails: {
          duration: 'PT3M30S'
        }
      }]
    })
  },
  youtubePlaylist: {
    ok: true,
    json: () => Promise.resolve({
      items: [{
        id: 'PL1234567890',
        snippet: {
          title: 'Test Playlist',
          description: 'A test playlist description',
          thumbnails: {
            medium: { url: 'https://example.com/playlist-thumbnail.jpg' }
          }
        },
        contentDetails: {
          itemCount: 5
        }
      }]
    })
  },
  error: {
    ok: false,
    status: 404,
    statusText: 'Not Found'
  }
}

// Mock localStorage
export const mockLocalStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
}

// Mock sessionStorage
export const mockSessionStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
}

// Mock window.URL.createObjectURL
export const mockCreateObjectURL = jest.fn(() => 'mock-url')

// Mock IntersectionObserver
export const mockIntersectionObserver = {
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}

// Mock ResizeObserver
export const mockResizeObserver = {
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}

// Mock YouTube IFrame API
export const mockYouTubePlayer = {
  playVideo: jest.fn(),
  pauseVideo: jest.fn(),
  seekTo: jest.fn(),
  getCurrentTime: jest.fn().mockReturnValue(0),
  getDuration: jest.fn().mockReturnValue(100),
  getPlayerState: jest.fn().mockReturnValue(1),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  loadVideoById: jest.fn(),
  cueVideoById: jest.fn(),
  stopVideo: jest.fn(),
  mute: jest.fn(),
  unMute: jest.fn(),
  isMuted: jest.fn().mockReturnValue(false),
  setVolume: jest.fn(),
  getVolume: jest.fn().mockReturnValue(50),
  setPlaybackRate: jest.fn(),
  getPlaybackRate: jest.fn().mockReturnValue(1),
  getAvailablePlaybackRates: jest.fn().mockReturnValue([0.25, 0.5, 1, 1.25, 1.5, 2]),
  setLoop: jest.fn(),
  setShuffle: jest.fn(),
  getVideoData: jest.fn().mockReturnValue({ video_id: 'dQw4w9WgXcQ' }),
  getVideoUrl: jest.fn().mockReturnValue('https://www.youtube.com/watch?v=dQw4w9WgXcQ'),
  getPlaylist: jest.fn().mockReturnValue([]),
  getPlaylistIndex: jest.fn().mockReturnValue(0),
  getIframe: jest.fn().mockReturnValue(document.createElement('iframe')),
  destroy: jest.fn(),
}

export const mockYT = {
  Player: jest.fn().mockImplementation(() => mockYouTubePlayer),
  PlayerState: {
    UNSTARTED: -1,
    ENDED: 0,
    PLAYING: 1,
    PAUSED: 2,
    BUFFERING: 3,
    CUED: 5,
  },
  ReadyState: {
    UNSTARTED: -1,
    ENDED: 0,
    PLAYING: 1,
    PAUSED: 2,
    BUFFERING: 3,
    CUED: 5,
  },
}

// Add a simple test to satisfy Jest
describe('Mocks', () => {
  it('should export mock data', () => {
    expect(mockSupabaseClient).toBeDefined()
    expect(mockYouTubeVideoData).toBeDefined()
    expect(mockStudyPlan).toBeDefined()
  })
}) 