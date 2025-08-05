import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { useRouter } from 'next/navigation'
import Page from '../../app/page'
import { mockSupabaseContext } from '../setup/mocks'
import { createMockStudyPlan } from '../utils/test-utils'

// Mock Next.js navigation
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}))

// Mock Supabase context
jest.mock('../../components/SupabaseProvider', () => ({
  useSupabase: () => ({
    user: { id: 'user-1', email: 'test@example.com' },
    loading: false,
  }),
}))

// Mock Header component
jest.mock('@/components/Header', () => {
  return function MockHeader() {
    return <div data-testid="header">Header</div>
  }
})

describe('Main Page Component', () => {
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
    it('should render header component', () => {
      render(<Page />)

      expect(screen.getByTestId('header')).toBeInTheDocument()
    })

    it('should render main content area', () => {
      render(<Page />)

      expect(screen.getByRole('main')).toBeInTheDocument()
    })

    it('should render page title', () => {
      render(<Page />)

      expect(screen.getByText('My Study Plans')).toBeInTheDocument()
    })

    it('should render create plan button', () => {
      render(<Page />)

      expect(screen.getByRole('button', { name: /create new plan/i })).toBeInTheDocument()
    })
  })

  describe('Study Plans Display', () => {
    it('should display study plans when available', async () => {
      const mockStudyPlans = [
        createMockStudyPlan({
          id: 'plan-1',
          title: 'Test Plan 1',
          description: 'Test Description 1',
        }),
        createMockStudyPlan({
          id: 'plan-2',
          title: 'Test Plan 2',
          description: 'Test Description 2',
        }),
      ]

      // Mock the fetchStudyPlans function
      const mockFetchStudyPlans = jest.fn().mockResolvedValue(mockStudyPlans)
      jest.doMock('../../lib/supabase', () => ({
        fetchStudyPlans: mockFetchStudyPlans,
      }))

      render(<Page />)

      await waitFor(() => {
        expect(screen.getByText('Test Plan 1')).toBeInTheDocument()
        expect(screen.getByText('Test Plan 2')).toBeInTheDocument()
      })
    })

    it('should display empty state when no study plans exist', async () => {
      const mockFetchStudyPlans = jest.fn().mockResolvedValue([])
      jest.doMock('../../lib/supabase', () => ({
        fetchStudyPlans: mockFetchStudyPlans,
      }))

      render(<Page />)

      await waitFor(() => {
        expect(screen.getByText(/no study plans yet/i)).toBeInTheDocument()
        expect(screen.getByText(/create your first study plan/i)).toBeInTheDocument()
      })
    })

    it('should display loading state while fetching study plans', () => {
      const mockFetchStudyPlans = jest.fn().mockImplementation(() => new Promise(() => {}))
      jest.doMock('../../lib/supabase', () => ({
        fetchStudyPlans: mockFetchStudyPlans,
      }))

      render(<Page />)

      expect(screen.getByText(/loading/i)).toBeInTheDocument()
    })

    it('should display error state when fetching fails', async () => {
      const mockFetchStudyPlans = jest.fn().mockRejectedValue(new Error('Failed to fetch'))
      jest.doMock('../../lib/supabase', () => ({
        fetchStudyPlans: mockFetchStudyPlans,
      }))

      render(<Page />)

      await waitFor(() => {
        expect(screen.getByText(/error loading study plans/i)).toBeInTheDocument()
        expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument()
      })
    })
  })

  describe('Navigation', () => {
    it('should navigate to create page when create plan button is clicked', () => {
      render(<Page />)

      const createButton = screen.getByRole('button', { name: /create new plan/i })
      fireEvent.click(createButton)

      expect(mockRouter.push).toHaveBeenCalledWith('/create')
    })

    it('should navigate to create page when empty state create button is clicked', async () => {
      const mockFetchStudyPlans = jest.fn().mockResolvedValue([])
      jest.doMock('../../lib/supabase', () => ({
        fetchStudyPlans: mockFetchStudyPlans,
      }))

      render(<Page />)

      await waitFor(() => {
        const createButton = screen.getByRole('button', { name: /create your first study plan/i })
        fireEvent.click(createButton)
      })

      expect(mockRouter.push).toHaveBeenCalledWith('/create')
    })
  })

  describe('Study Plan Interactions', () => {
    it('should handle study plan card clicks', async () => {
      const mockStudyPlans = [
        createMockStudyPlan({
          id: 'plan-1',
          title: 'Test Plan 1',
        }),
      ]

      const mockFetchStudyPlans = jest.fn().mockResolvedValue(mockStudyPlans)
      jest.doMock('../../lib/supabase', () => ({
        fetchStudyPlans: mockFetchStudyPlans,
      }))

      render(<Page />)

      await waitFor(() => {
        const planCard = screen.getByText('Test Plan 1')
        fireEvent.click(planCard)
      })

      expect(mockRouter.push).toHaveBeenCalledWith('/plan/plan-1')
    })

    it('should handle study plan card keyboard navigation', async () => {
      const mockStudyPlans = [
        createMockStudyPlan({
          id: 'plan-1',
          title: 'Test Plan 1',
        }),
      ]

      const mockFetchStudyPlans = jest.fn().mockResolvedValue(mockStudyPlans)
      jest.doMock('../../lib/supabase', () => ({
        fetchStudyPlans: mockFetchStudyPlans,
      }))

      render(<Page />)

      await waitFor(() => {
        const planCard = screen.getByText('Test Plan 1')
        fireEvent.keyDown(planCard, { key: 'Enter', code: 'Enter' })
      })

      expect(mockRouter.push).toHaveBeenCalledWith('/plan/plan-1')
    })
  })

  describe('Error Handling', () => {
    it('should retry fetching when retry button is clicked', async () => {
      const mockFetchStudyPlans = jest.fn()
        .mockRejectedValueOnce(new Error('Failed to fetch'))
        .mockResolvedValueOnce([])

      jest.doMock('../../lib/supabase', () => ({
        fetchStudyPlans: mockFetchStudyPlans,
      }))

      render(<Page />)

      await waitFor(() => {
        expect(screen.getByText(/error loading study plans/i)).toBeInTheDocument()
      })

      const retryButton = screen.getByRole('button', { name: /try again/i })
      fireEvent.click(retryButton)

      await waitFor(() => {
        expect(mockFetchStudyPlans).toHaveBeenCalledTimes(2)
      })
    })

    it('should handle navigation errors gracefully', () => {
      mockRouter.push.mockImplementation(() => {
        throw new Error('Navigation failed')
      })

      render(<Page />)

      const createButton = screen.getByRole('button', { name: /create new plan/i })
      
      expect(() => {
        fireEvent.click(createButton)
      }).not.toThrow()
    })
  })

  describe('Authentication States', () => {
    it('should redirect to login when user is not authenticated', () => {
      const unauthenticatedContext = {
        ...mockSupabaseContext,
        user: null,
        session: null,
      }

      jest.doMock('../../components/SupabaseProvider', () => ({
        useSupabase: () => unauthenticatedContext,
      }))

      render(<Page />)

      expect(mockRouter.replace).toHaveBeenCalledWith('/login')
    })

    it('should show loading state when authentication is loading', () => {
      const loadingContext = {
        ...mockSupabaseContext,
        loading: true,
      }

      jest.doMock('../../components/SupabaseProvider', () => ({
        useSupabase: () => loadingContext,
      }))

      render(<Page />)

      expect(screen.getByText(/loading/i)).toBeInTheDocument()
    })
  })

  describe('Responsive Design', () => {
    it('should render correctly on different screen sizes', () => {
      render(<Page />)

      const mainContent = screen.getByRole('main')
      expect(mainContent).toBeInTheDocument()
    })

    it('should handle window resize events', () => {
      render(<Page />)

      // Simulate window resize
      fireEvent(window, new Event('resize'))

      // Should handle resize without errors
      expect(screen.getByRole('main')).toBeInTheDocument()
    })
  })

  describe('Performance', () => {
    it('should handle many study plans efficiently', async () => {
      const manyStudyPlans = Array.from({ length: 50 }, (_, i) =>
        createMockStudyPlan({
          id: `plan-${i}`,
          title: `Test Plan ${i}`,
          description: `Description ${i}`,
        })
      )

      const mockFetchStudyPlans = jest.fn().mockResolvedValue(manyStudyPlans)
      jest.doMock('../../lib/supabase', () => ({
        fetchStudyPlans: mockFetchStudyPlans,
      }))

      const startTime = performance.now()
      render(<Page />)
      const endTime = performance.now()

      // Should render within reasonable time
      expect(endTime - startTime).toBeLessThan(1000)

      await waitFor(() => {
        expect(screen.getByText('Test Plan 0')).toBeInTheDocument()
        expect(screen.getByText('Test Plan 49')).toBeInTheDocument()
      })
    })
  })

  describe('Data Refresh', () => {
    it('should refresh study plans when component mounts', async () => {
      const mockFetchStudyPlans = jest.fn().mockResolvedValue([])
      jest.doMock('../../lib/supabase', () => ({
        fetchStudyPlans: mockFetchStudyPlans,
      }))

      render(<Page />)

      await waitFor(() => {
        expect(mockFetchStudyPlans).toHaveBeenCalledTimes(1)
      })
    })

    it('should refresh study plans when user changes', async () => {
      const mockFetchStudyPlans = jest.fn().mockResolvedValue([])
      jest.doMock('../../lib/supabase', () => ({
        fetchStudyPlans: mockFetchStudyPlans,
      }))

      const { rerender } = render(<Page />)

      // Simulate user change
      const newUser = { id: 'user-2', email: 'user2@example.com' }
      const newContext = {
        ...mockSupabaseContext,
        user: newUser,
      }

      jest.doMock('../../components/SupabaseProvider', () => ({
        useSupabase: () => newContext,
      }))

      rerender(<Page />)

      await waitFor(() => {
        expect(mockFetchStudyPlans).toHaveBeenCalledTimes(2)
      })
    })
  })

  describe('Search and Filter', () => {
    it('should filter study plans by search term', async () => {
      const mockStudyPlans = [
        createMockStudyPlan({
          id: 'plan-1',
          title: 'React Tutorial',
          description: 'Learn React basics',
        }),
        createMockStudyPlan({
          id: 'plan-2',
          title: 'JavaScript Fundamentals',
          description: 'Core JavaScript concepts',
        }),
      ]

      const mockFetchStudyPlans = jest.fn().mockResolvedValue(mockStudyPlans)
      jest.doMock('../../lib/supabase', () => ({
        fetchStudyPlans: mockFetchStudyPlans,
      }))

      render(<Page />)

      await waitFor(() => {
        expect(screen.getByText('React Tutorial')).toBeInTheDocument()
        expect(screen.getByText('JavaScript Fundamentals')).toBeInTheDocument()
      })

      const searchInput = screen.getByPlaceholderText(/search study plans/i)
      fireEvent.change(searchInput, { target: { value: 'React' } })

      await waitFor(() => {
        expect(screen.getByText('React Tutorial')).toBeInTheDocument()
        expect(screen.queryByText('JavaScript Fundamentals')).not.toBeInTheDocument()
      })
    })

    it('should clear search and show all plans', async () => {
      const mockStudyPlans = [
        createMockStudyPlan({
          id: 'plan-1',
          title: 'React Tutorial',
        }),
        createMockStudyPlan({
          id: 'plan-2',
          title: 'JavaScript Fundamentals',
        }),
      ]

      const mockFetchStudyPlans = jest.fn().mockResolvedValue(mockStudyPlans)
      jest.doMock('../../lib/supabase', () => ({
        fetchStudyPlans: mockFetchStudyPlans,
      }))

      render(<Page />)

      await waitFor(() => {
        expect(screen.getByText('React Tutorial')).toBeInTheDocument()
        expect(screen.getByText('JavaScript Fundamentals')).toBeInTheDocument()
      })

      const searchInput = screen.getByPlaceholderText(/search study plans/i)
      fireEvent.change(searchInput, { target: { value: 'React' } })

      await waitFor(() => {
        expect(screen.queryByText('JavaScript Fundamentals')).not.toBeInTheDocument()
      })

      fireEvent.change(searchInput, { target: { value: '' } })

      await waitFor(() => {
        expect(screen.getByText('React Tutorial')).toBeInTheDocument()
        expect(screen.getByText('JavaScript Fundamentals')).toBeInTheDocument()
      })
    })
  })

  describe('Sorting', () => {
    it('should sort study plans by creation date', async () => {
      const mockStudyPlans = [
        createMockStudyPlan({
          id: 'plan-1',
          title: 'Old Plan',
          created_at: '2024-01-01T00:00:00Z',
        }),
        createMockStudyPlan({
          id: 'plan-2',
          title: 'New Plan',
          created_at: '2024-01-02T00:00:00Z',
        }),
      ]

      const mockFetchStudyPlans = jest.fn().mockResolvedValue(mockStudyPlans)
      jest.doMock('../../lib/supabase', () => ({
        fetchStudyPlans: mockFetchStudyPlans,
      }))

      render(<Page />)

      await waitFor(() => {
        const planCards = screen.getAllByRole('button')
        // Newest first (default)
        expect(planCards[0]).toHaveTextContent('New Plan')
        expect(planCards[1]).toHaveTextContent('Old Plan')
      })
    })

    it('should sort study plans by title', async () => {
      const mockStudyPlans = [
        createMockStudyPlan({
          id: 'plan-1',
          title: 'Zebra Plan',
        }),
        createMockStudyPlan({
          id: 'plan-2',
          title: 'Alpha Plan',
        }),
      ]

      const mockFetchStudyPlans = jest.fn().mockResolvedValue(mockStudyPlans)
      jest.doMock('../../lib/supabase', () => ({
        fetchStudyPlans: mockFetchStudyPlans,
      }))

      render(<Page />)

      await waitFor(() => {
        const sortSelect = screen.getByRole('combobox')
        fireEvent.change(sortSelect, { target: { value: 'title' } })
      })

      await waitFor(() => {
        const planCards = screen.getAllByRole('button')
        expect(planCards[0]).toHaveTextContent('Alpha Plan')
        expect(planCards[1]).toHaveTextContent('Zebra Plan')
      })
    })
  })
}) 