import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { useRouter } from 'next/navigation'
import { StudyPlanCard } from '../../components/StudyPlanCard'
import { createMockStudyPlan, createMockVideo, createMockProgress } from '../utils/test-utils'

// Mock Next.js navigation
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}))

describe('StudyPlanCard Component', () => {
  const mockRouter = {
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
    back: jest.fn(),
    forward: jest.fn(),
    refresh: jest.fn(),
  }

  beforeEach(() => {
    (useRouter as jest.Mock).mockReturnValue(mockRouter)
    jest.clearAllMocks()
  })

  describe('Rendering', () => {
    it('should render study plan card with basic information', () => {
      const studyPlan = createMockStudyPlan({
        title: 'Test Study Plan',
        description: 'Test Description',
      })

      render(<StudyPlanCard studyPlan={studyPlan} />)

      expect(screen.getByText('Test Study Plan')).toBeInTheDocument()
      expect(screen.getByText('Test Description')).toBeInTheDocument()
    })

    it('should render study plan without description', () => {
      const studyPlan = createMockStudyPlan({
        title: 'Test Study Plan',
        description: undefined,
      })

      render(<StudyPlanCard studyPlan={studyPlan} />)

      expect(screen.getByText('Test Study Plan')).toBeInTheDocument()
      expect(screen.queryByText('Test Description')).not.toBeInTheDocument()
    })

    it('should display video count correctly', () => {
      const videos = [
        createMockVideo({ id: 'video-1', title: 'Video 1' }),
        createMockVideo({ id: 'video-2', title: 'Video 2' }),
        createMockVideo({ id: 'video-3', title: 'Video 3' }),
      ]

      const studyPlan = createMockStudyPlan({
        title: 'Test Study Plan',
        videos,
      })

      render(<StudyPlanCard studyPlan={studyPlan} />)

      expect(screen.getByText('3 videos')).toBeInTheDocument()
    })

    it('should display single video count correctly', () => {
      const videos = [createMockVideo({ id: 'video-1', title: 'Video 1' })]

      const studyPlan = createMockStudyPlan({
        title: 'Test Study Plan',
        videos,
      })

      render(<StudyPlanCard studyPlan={studyPlan} />)

      expect(screen.getByText('1 video')).toBeInTheDocument()
    })

    it('should display zero videos when no videos exist', () => {
      const studyPlan = createMockStudyPlan({
        title: 'Test Study Plan',
        videos: [],
      })

      render(<StudyPlanCard studyPlan={studyPlan} />)

      expect(screen.getByText('0 videos')).toBeInTheDocument()
    })
  })

  describe('Progress Display', () => {
    it('should display progress percentage correctly', () => {
      const videos = [
        createMockVideo({ id: 'video-1' }),
        createMockVideo({ id: 'video-2' }),
        createMockVideo({ id: 'video-3' }),
      ]

      const progress = [
        createMockProgress({ video_id: 'video-1', completed: true }),
        createMockProgress({ video_id: 'video-2', completed: false }),
        createMockProgress({ video_id: 'video-3', completed: true }),
      ]

      const studyPlan = createMockStudyPlan({
        title: 'Test Study Plan',
        videos,
        progress,
      })

      render(<StudyPlanCard studyPlan={studyPlan} />)

      expect(screen.getByText('67%')).toBeInTheDocument()
      expect(screen.getByText('2 of 3 completed')).toBeInTheDocument()
    })

    it('should display 100% progress when all videos completed', () => {
      const videos = [
        createMockVideo({ id: 'video-1' }),
        createMockVideo({ id: 'video-2' }),
      ]

      const progress = [
        createMockProgress({ video_id: 'video-1', completed: true }),
        createMockProgress({ video_id: 'video-2', completed: true }),
      ]

      const studyPlan = createMockStudyPlan({
        title: 'Test Study Plan',
        videos,
        progress,
      })

      render(<StudyPlanCard studyPlan={studyPlan} />)

      expect(screen.getByText('100%')).toBeInTheDocument()
      expect(screen.getByText('2 of 2 completed')).toBeInTheDocument()
    })

    it('should display 0% progress when no videos completed', () => {
      const videos = [
        createMockVideo({ id: 'video-1' }),
        createMockVideo({ id: 'video-2' }),
      ]

      const progress = [
        createMockProgress({ video_id: 'video-1', completed: false }),
        createMockProgress({ video_id: 'video-2', completed: false }),
      ]

      const studyPlan = createMockStudyPlan({
        title: 'Test Study Plan',
        videos,
        progress,
      })

      render(<StudyPlanCard studyPlan={studyPlan} />)

      expect(screen.getByText('0%')).toBeInTheDocument()
      expect(screen.getByText('0 of 2 completed')).toBeInTheDocument()
    })

    it('should handle missing progress data', () => {
      const videos = [
        createMockVideo({ id: 'video-1' }),
        createMockVideo({ id: 'video-2' }),
      ]

      const studyPlan = createMockStudyPlan({
        title: 'Test Study Plan',
        videos,
        progress: [],
      })

      render(<StudyPlanCard studyPlan={studyPlan} />)

      expect(screen.getByText('0%')).toBeInTheDocument()
      expect(screen.getByText('0 of 2 completed')).toBeInTheDocument()
    })

    it('should display progress bar with correct width', () => {
      const videos = [
        createMockVideo({ id: 'video-1' }),
        createMockVideo({ id: 'video-2' }),
        createMockVideo({ id: 'video-3' }),
        createMockVideo({ id: 'video-4' }),
      ]

      const progress = [
        createMockProgress({ video_id: 'video-1', completed: true }),
        createMockProgress({ video_id: 'video-2', completed: true }),
        createMockProgress({ video_id: 'video-3', completed: false }),
        createMockProgress({ video_id: 'video-4', completed: false }),
      ]

      const studyPlan = createMockStudyPlan({
        title: 'Test Study Plan',
        videos,
        progress,
      })

      render(<StudyPlanCard studyPlan={studyPlan} />)

      const progressBar = screen.getByRole('progressbar')
      expect(progressBar).toHaveAttribute('aria-valuenow', '50')
      expect(progressBar).toHaveAttribute('aria-valuemax', '100')
    })
  })

  describe('Navigation', () => {
    it('should navigate to study plan page when card is clicked', () => {
      const studyPlan = createMockStudyPlan({
        id: 'plan-1',
        title: 'Test Study Plan',
      })

      render(<StudyPlanCard studyPlan={studyPlan} />)

      const card = screen.getByRole('button')
      fireEvent.click(card)

      expect(mockRouter.push).toHaveBeenCalledWith('/plan/plan-1')
    })

    it('should navigate to study plan page when enter key is pressed', () => {
      const studyPlan = createMockStudyPlan({
        id: 'plan-1',
        title: 'Test Study Plan',
      })

      render(<StudyPlanCard studyPlan={studyPlan} />)

      const card = screen.getByRole('button')
      fireEvent.keyDown(card, { key: 'Enter', code: 'Enter' })

      expect(mockRouter.push).toHaveBeenCalledWith('/plan/plan-1')
    })

    it('should navigate to study plan page when space key is pressed', () => {
      const studyPlan = createMockStudyPlan({
        id: 'plan-1',
        title: 'Test Study Plan',
      })

      render(<StudyPlanCard studyPlan={studyPlan} />)

      const card = screen.getByRole('button')
      fireEvent.keyDown(card, { key: ' ', code: 'Space' })

      expect(mockRouter.push).toHaveBeenCalledWith('/plan/plan-1')
    })
  })

  describe('Date Formatting', () => {
    it('should display formatted creation date', () => {
      const studyPlan = createMockStudyPlan({
        title: 'Test Study Plan',
        created_at: '2024-01-15T10:30:00Z',
      })

      render(<StudyPlanCard studyPlan={studyPlan} />)

      // Should display a formatted date
      expect(screen.getByText(/Jan 15, 2024/)).toBeInTheDocument()
    })

    it('should handle different date formats', () => {
      const studyPlan = createMockStudyPlan({
        title: 'Test Study Plan',
        created_at: '2024-12-25T00:00:00Z',
      })

      render(<StudyPlanCard studyPlan={studyPlan} />)

      expect(screen.getByText(/Dec 25, 2024/)).toBeInTheDocument()
    })
  })

  describe('Accessibility', () => {
    it('should have proper ARIA labels', () => {
      const studyPlan = createMockStudyPlan({
        title: 'Test Study Plan',
        description: 'Test Description',
      })

      render(<StudyPlanCard studyPlan={studyPlan} />)

      const card = screen.getByRole('button')
      expect(card).toHaveAttribute('aria-label', expect.stringContaining('Test Study Plan'))
    })

    it('should have proper progress bar accessibility', () => {
      const videos = [
        createMockVideo({ id: 'video-1' }),
        createMockVideo({ id: 'video-2' }),
      ]

      const progress = [
        createMockProgress({ video_id: 'video-1', completed: true }),
        createMockProgress({ video_id: 'video-2', completed: false }),
      ]

      const studyPlan = createMockStudyPlan({
        title: 'Test Study Plan',
        videos,
        progress,
      })

      render(<StudyPlanCard studyPlan={studyPlan} />)

      const progressBar = screen.getByRole('progressbar')
      expect(progressBar).toHaveAttribute('aria-label', 'Progress: 50%')
      expect(progressBar).toHaveAttribute('aria-valuenow', '50')
      expect(progressBar).toHaveAttribute('aria-valuemin', '0')
      expect(progressBar).toHaveAttribute('aria-valuemax', '100')
    })

    it('should support keyboard navigation', () => {
      const studyPlan = createMockStudyPlan({
        title: 'Test Study Plan',
      })

      render(<StudyPlanCard studyPlan={studyPlan} />)

      const card = screen.getByRole('button')
      card.focus()

      expect(card).toHaveFocus()
    })
  })

  describe('Error Handling', () => {
    it('should handle navigation errors gracefully', () => {
      mockRouter.push.mockImplementation(() => {
        throw new Error('Navigation failed')
      })

      const studyPlan = createMockStudyPlan({
        title: 'Test Study Plan',
      })

      render(<StudyPlanCard studyPlan={studyPlan} />)

      const card = screen.getByRole('button')
      
      // Should not crash when navigation fails
      expect(() => {
        fireEvent.click(card)
      }).not.toThrow()
    })

    it('should handle invalid date gracefully', () => {
      const studyPlan = createMockStudyPlan({
        title: 'Test Study Plan',
        created_at: 'invalid-date',
      })

      render(<StudyPlanCard studyPlan={studyPlan} />)

      // Should still render the card without crashing
      expect(screen.getByText('Test Study Plan')).toBeInTheDocument()
    })

    it('should handle missing study plan data gracefully', () => {
      const studyPlan = {
        id: 'plan-1',
        user_id: 'user-1',
        title: 'Test Study Plan',
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z',
      }

      render(<StudyPlanCard studyPlan={studyPlan as any} />)

      // Should still render with default values
      expect(screen.getByText('Test Study Plan')).toBeInTheDocument()
      expect(screen.getByText('0 videos')).toBeInTheDocument()
    })
  })

  describe('Responsive Design', () => {
    it('should render correctly on different screen sizes', () => {
      const studyPlan = createMockStudyPlan({
        title: 'Test Study Plan',
        description: 'A very long description that might wrap to multiple lines on smaller screens',
      })

      render(<StudyPlanCard studyPlan={studyPlan} />)

      // Should render without layout issues
      expect(screen.getByText('Test Study Plan')).toBeInTheDocument()
      expect(screen.getByText('A very long description that might wrap to multiple lines on smaller screens')).toBeInTheDocument()
    })

    it('should handle long titles gracefully', () => {
      const studyPlan = createMockStudyPlan({
        title: 'This is a very long study plan title that might exceed the card width and need to be truncated or wrapped appropriately',
        description: 'Test Description',
      })

      render(<StudyPlanCard studyPlan={studyPlan} />)

      // Should render without breaking layout
      expect(screen.getByText(/This is a very long study plan title/)).toBeInTheDocument()
    })
  })

  describe('Performance', () => {
    it('should render efficiently with many videos', () => {
      const videos = Array.from({ length: 100 }, (_, i) =>
        createMockVideo({ id: `video-${i}`, title: `Video ${i}` })
      )

      const progress = videos.map(video =>
        createMockProgress({ video_id: video.id, completed: Math.random() > 0.5 })
      )

      const studyPlan = createMockStudyPlan({
        title: 'Test Study Plan',
        videos,
        progress,
      })

      const startTime = performance.now()
      render(<StudyPlanCard studyPlan={studyPlan} />)
      const endTime = performance.now()

      // Should render within reasonable time (less than 100ms)
      expect(endTime - startTime).toBeLessThan(100)
      expect(screen.getByText('100 videos')).toBeInTheDocument()
    })
  })
}) 