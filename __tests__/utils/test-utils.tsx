import React, { ReactElement } from 'react'
import { render, RenderOptions } from '@testing-library/react'
import { SupabaseProvider } from '../../components/SupabaseProvider'
import { mockSupabaseClient, mockSession } from '../setup/mocks'

// Custom render function that includes providers
const AllTheProviders = ({ children }: { children: React.ReactNode }) => {
  return (
    <SupabaseProvider>
      {children}
    </SupabaseProvider>
  )
}

const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) => render(ui, { wrapper: AllTheProviders, ...options })

// Mock Supabase context
export const mockSupabaseContext = {
  supabase: mockSupabaseClient,
  session: mockSession,
  user: mockSession.user,
  loading: false,
  signUp: jest.fn(),
  signIn: jest.fn(),
  signOut: jest.fn(),
}

// Mock theme context
export const mockThemeContext = {
  theme: 'light',
  setTheme: jest.fn(),
  systemTheme: 'light',
}

// Helper function to wait for async operations
export const waitForAsync = (ms: number = 0) => new Promise(resolve => setTimeout(resolve, ms))

// Helper function to mock IntersectionObserver
export const mockIntersectionObserver = () => {
  const mockIntersectionObserver = jest.fn()
  mockIntersectionObserver.mockReturnValue({
    observe: () => null,
    unobserve: () => null,
    disconnect: () => null,
  })
  window.IntersectionObserver = mockIntersectionObserver
}

// Helper function to mock ResizeObserver
export const mockResizeObserver = () => {
  const mockResizeObserver = jest.fn()
  mockResizeObserver.mockReturnValue({
    observe: () => null,
    unobserve: () => null,
    disconnect: () => null,
  })
  window.ResizeObserver = mockResizeObserver
}

// Helper function to create mock video data
export const createMockVideo = (overrides = {}) => ({
  id: 'video-1',
  study_plan_id: 'plan-1',
  video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  video_id: 'dQw4w9WgXcQ',
  title: 'Test Video',
  thumbnail_url: 'https://example.com/thumbnail.jpg',
  duration: 'PT3M30S',
  order_index: 0,
  created_at: '2024-01-01T00:00:00Z',
  ...overrides,
})

// Helper function to create mock study plan data
export const createMockStudyPlan = (overrides = {}) => ({
  id: 'plan-1',
  user_id: 'user-1',
  title: 'Test Study Plan',
  description: 'A test study plan',
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
  videos: [],
  progress: [],
  ...overrides,
})

// Helper function to create mock progress data
export const createMockProgress = (overrides = {}) => ({
  id: 'progress-1',
  user_id: 'user-1',
  video_id: 'video-1',
  completed: false,
  watched_seconds: 0,
  last_watched_at: '2024-01-01T00:00:00Z',
  ...overrides,
})

// Helper function to create mock note data
export const createMockNote = (overrides = {}) => ({
  id: 'note-1',
  user_id: 'user-1',
  video_id: 'video-1',
  content: 'Test note content',
  timestamp_seconds: 30,
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
  ...overrides,
})

// Helper function to create mock study session data
export const createMockStudySession = (overrides = {}) => ({
  id: 'session-1',
  user_id: 'user-1',
  study_plan_id: 'plan-1',
  started_at: '2024-01-01T00:00:00Z',
  ended_at: null,
  duration_seconds: 0,
  paused_seconds: 0,
  pause_count: 0,
  ...overrides,
})

// Helper function to simulate user interactions
export const simulateUserInteraction = {
  click: (element: HTMLElement) => {
    element.click()
  },
  type: (element: HTMLElement, text: string) => {
    if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
      element.value = text
      element.dispatchEvent(new Event('input', { bubbles: true }))
    }
  },
  change: (element: HTMLElement, value: string) => {
    if (element instanceof HTMLInputElement || element instanceof HTMLSelectElement) {
      element.value = value
      element.dispatchEvent(new Event('change', { bubbles: true }))
    }
  },
  focus: (element: HTMLElement) => {
    element.focus()
  },
  blur: (element: HTMLElement) => {
    element.blur()
  },
}

// Helper function to mock fetch with specific responses
export const mockFetch = (response: any) => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: () => Promise.resolve(response),
  })
}

// Helper function to mock fetch with error
export const mockFetchError = (status: number = 404, statusText: string = 'Not Found') => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: false,
    status,
    statusText,
  })
}

// Helper function to mock localStorage
export const mockLocalStorage = () => {
  const store: { [key: string]: string } = {}
  return {
    getItem: jest.fn((key: string) => store[key] || null),
    setItem: jest.fn((key: string, value: string) => {
      store[key] = value
    }),
    removeItem: jest.fn((key: string) => {
      delete store[key]
    }),
    clear: jest.fn(() => {
      Object.keys(store).forEach(key => delete store[key])
    }),
  }
}

// Helper function to mock sessionStorage
export const mockSessionStorage = () => {
  const store: { [key: string]: string } = {}
  return {
    getItem: jest.fn((key: string) => store[key] || null),
    setItem: jest.fn((key: string, value: string) => {
      store[key] = value
    }),
    removeItem: jest.fn((key: string) => {
      delete store[key]
    }),
    clear: jest.fn(() => {
      Object.keys(store).forEach(key => delete store[key])
    }),
  }
}

// Helper function to format time for testing
export const formatTime = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`
}

// Helper function to parse YouTube duration
export const parseYouTubeDuration = (duration: string): number => {
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
  if (!match) return 0

  const hours = parseInt(match[1] || '0')
  const minutes = parseInt(match[2] || '0')
  const seconds = parseInt(match[3] || '0')

  return hours * 3600 + minutes * 60 + seconds
}

// Helper function to extract YouTube video ID
export const extractYouTubeVideoId = (url: string): string | null => {
  const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/
  const match = url.match(regex)
  return match ? match[1] : null
}

// Helper function to extract YouTube playlist ID
export const extractYouTubePlaylistId = (url: string): string | null => {
  const regex = /(?:youtube\.com\/playlist\?list=|youtube\.com\/watch\?.*list=)([^&]+)/
  const match = url.match(regex)
  return match ? match[1] : null
}

// Re-export everything from testing library
export * from '@testing-library/react'
export { customRender as render } 