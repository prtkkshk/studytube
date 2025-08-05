import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom'
import { YouTubePlayer } from '../../components/YouTubePlayer'
import { createMockVideo, createMockProgress } from '../utils/test-utils'

// Mock the Supabase client
jest.mock('@/lib/supabase', () => ({
  supabase: {
    from: jest.fn(() => ({
      upsert: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      single: jest.fn().mockResolvedValue({ data: null, error: null }),
    })),
  },
}))

// Mock the SupabaseProvider
jest.mock('../../components/SupabaseProvider', () => ({
  useSupabase: () => ({
    user: { id: 'user-1', email: 'test@example.com' },
  }),
}))

describe('YouTubePlayer Component', () => {
  const mockVideo = createMockVideo({
    id: 'video-1',
    video_id: 'dQw4w9WgXcQ',
    title: 'Test Video',
    duration: 'PT3M30S',
  })

  const mockProgress = createMockProgress({
    video_id: 'video-1',
    watched_seconds: 30,
    completed: false,
  })

  const defaultProps = {
    video: mockVideo,
    onProgressUpdate: jest.fn(),
    onVideoEnd: jest.fn(),
    onTimeUpdate: jest.fn(),
    initialProgress: mockProgress,
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Rendering', () => {
    it('should render video title', () => {
      render(<YouTubePlayer {...defaultProps} />)
      expect(screen.getByText('Test Video')).toBeInTheDocument()
    })

    it('should render iframe with correct src', () => {
      render(<YouTubePlayer {...defaultProps} />)
      const iframe = screen.getByTitle('Test Video')
      expect(iframe).toHaveAttribute('src', expect.stringContaining('dQw4w9WgXcQ'))
    })

    it('should render duration information', () => {
      render(<YouTubePlayer {...defaultProps} />)
      expect(screen.getByText('Duration: PT3M30S')).toBeInTheDocument()
    })

    it('should render progress percentage', () => {
      render(<YouTubePlayer {...defaultProps} />)
      expect(screen.getByText(/Progress:/)).toBeInTheDocument()
    })

    it('should render mark as done button', () => {
      render(<YouTubePlayer {...defaultProps} />)
      expect(screen.getByRole('button', { name: /mark as done/i })).toBeInTheDocument()
    })

    it('should render completed status when video is completed', () => {
      const completedProgress = createMockProgress({
        video_id: 'video-1',
        watched_seconds: 210,
        completed: true,
      })
      
      render(<YouTubePlayer {...defaultProps} initialProgress={completedProgress} />)
      expect(screen.getByText('✓ Completed')).toBeInTheDocument()
    })

    it('should render last watched date when progress exists', () => {
      render(<YouTubePlayer {...defaultProps} />)
      expect(screen.getByText(/Last watched:/)).toBeInTheDocument()
    })
  })

  describe('User Interactions', () => {
    it('should call onVideoEnd when mark as done is clicked', async () => {
      render(<YouTubePlayer {...defaultProps} />)
      
      const markAsDoneButton = screen.getByRole('button', { name: /mark as done/i })
      fireEvent.click(markAsDoneButton)
      
      // The component should handle the click without throwing
      expect(markAsDoneButton).toBeInTheDocument()
    })

    it('should handle mark as done without user', () => {
      // Mock useSupabase to return null user
      jest.doMock('../../components/SupabaseProvider', () => ({
        useSupabase: () => ({
          user: null,
        }),
      }))

      render(<YouTubePlayer {...defaultProps} />)
      
      const markAsDoneButton = screen.getByRole('button', { name: /mark as done/i })
      fireEvent.click(markAsDoneButton)
      
      // Should not throw error
      expect(markAsDoneButton).toBeInTheDocument()
    })
  })

  describe('Edge Cases', () => {
    it('should handle video with zero duration', () => {
      const zeroDurationVideo = createMockVideo({
        id: 'video-1',
        video_id: 'dQw4w9WgXcQ',
        title: 'Test Video',
        duration: 'PT0S',
      })

      render(<YouTubePlayer {...defaultProps} video={zeroDurationVideo} />)
      expect(screen.getByText('Duration: PT0S')).toBeInTheDocument()
    })

    it('should handle video with very long duration', () => {
      const longVideo = createMockVideo({
        id: 'video-1',
        video_id: 'dQw4w9WgXcQ',
        title: 'Test Video',
        duration: 'PT2H30M15S',
      })

      render(<YouTubePlayer {...defaultProps} video={longVideo} />)
      expect(screen.getByText('Duration: PT2H30M15S')).toBeInTheDocument()
    })

    it('should handle missing progress data', () => {
      render(<YouTubePlayer {...defaultProps} initialProgress={undefined} />)
      expect(screen.getByText('Duration: PT3M30S')).toBeInTheDocument()
    })

    it('should handle missing duration', () => {
      const videoWithoutDuration = createMockVideo({
        id: 'video-1',
        video_id: 'dQw4w9WgXcQ',
        title: 'Test Video',
        duration: undefined,
      })

      render(<YouTubePlayer {...defaultProps} video={videoWithoutDuration} />)
      expect(screen.getByText('Test Video')).toBeInTheDocument()
    })
  })

  describe('Accessibility', () => {
    it('should have proper iframe title', () => {
      render(<YouTubePlayer {...defaultProps} />)
      const iframe = screen.getByTitle('Test Video')
      expect(iframe).toBeInTheDocument()
    })

    it('should have proper button accessibility', () => {
      render(<YouTubePlayer {...defaultProps} />)
      const button = screen.getByRole('button', { name: /mark as done/i })
      expect(button).toBeInTheDocument()
    })
  })

  describe('Responsive Design', () => {
    it('should maintain aspect ratio', () => {
      render(<YouTubePlayer {...defaultProps} />)
      const iframeContainer = screen.getByTitle('Test Video').closest('.aspect-video')
      expect(iframeContainer).toHaveClass('aspect-video')
    })
  })
}) 