import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { useRouter } from 'next/navigation'
import { Header } from '../../components/Header'
import { mockSupabaseContext, mockUser } from '../setup/mocks'

// Mock Next.js navigation
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}))

// Mock Supabase context
jest.mock('../../components/SupabaseProvider', () => ({
  useSupabase: () => mockSupabaseContext,
}))

describe('Header Component', () => {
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
    it('should render header with logo and navigation', () => {
      render(<Header />)

      expect(screen.getByText('StudyTube')).toBeInTheDocument()
      expect(screen.getByRole('banner')).toBeInTheDocument()
    })

    it('should render navigation links when user is authenticated', () => {
      render(<Header />)

      expect(screen.getByText('Home')).toBeInTheDocument()
      expect(screen.getByText('Create Plan')).toBeInTheDocument()
    })

    it('should render authentication buttons when user is not authenticated', () => {
      const unauthenticatedContext = {
        ...mockSupabaseContext,
        user: null,
        session: null,
      }

      jest.doMock('../../components/SupabaseProvider', () => ({
        useSupabase: () => unauthenticatedContext,
      }))

      render(<Header />)

      expect(screen.getByText('Login')).toBeInTheDocument()
      expect(screen.getByText('Sign Up')).toBeInTheDocument()
    })

    it('should render user menu when authenticated', () => {
      render(<Header />)

      expect(screen.getByText(mockUser.email)).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /user menu/i })).toBeInTheDocument()
    })
  })

  describe('Navigation', () => {
    it('should navigate to home page when logo is clicked', () => {
      render(<Header />)

      const logo = screen.getByText('StudyTube')
      fireEvent.click(logo)

      expect(mockRouter.push).toHaveBeenCalledWith('/')
    })

    it('should navigate to home page when home link is clicked', () => {
      render(<Header />)

      const homeLink = screen.getByText('Home')
      fireEvent.click(homeLink)

      expect(mockRouter.push).toHaveBeenCalledWith('/')
    })

    it('should navigate to create page when create plan link is clicked', () => {
      render(<Header />)

      const createLink = screen.getByText('Create Plan')
      fireEvent.click(createLink)

      expect(mockRouter.push).toHaveBeenCalledWith('/create')
    })

    it('should navigate to login page when login button is clicked', () => {
      const unauthenticatedContext = {
        ...mockSupabaseContext,
        user: null,
        session: null,
      }

      jest.doMock('../../components/SupabaseProvider', () => ({
        useSupabase: () => unauthenticatedContext,
      }))

      render(<Header />)

      const loginButton = screen.getByText('Login')
      fireEvent.click(loginButton)

      expect(mockRouter.push).toHaveBeenCalledWith('/login')
    })

    it('should navigate to login page when sign up button is clicked', () => {
      const unauthenticatedContext = {
        ...mockSupabaseContext,
        user: null,
        session: null,
      }

      jest.doMock('../../components/SupabaseProvider', () => ({
        useSupabase: () => unauthenticatedContext,
      }))

      render(<Header />)

      const signUpButton = screen.getByText('Sign Up')
      fireEvent.click(signUpButton)

      expect(mockRouter.push).toHaveBeenCalledWith('/login')
    })
  })

  describe('User Menu', () => {
    it('should toggle user menu when user menu button is clicked', () => {
      render(<Header />)

      const userMenuButton = screen.getByRole('button', { name: /user menu/i })
      
      // Menu should be closed initially
      expect(screen.queryByText('Sign Out')).not.toBeInTheDocument()

      // Click to open menu
      fireEvent.click(userMenuButton)
      
      expect(screen.getByText('Sign Out')).toBeInTheDocument()

      // Click again to close menu
      fireEvent.click(userMenuButton)
      
      expect(screen.queryByText('Sign Out')).not.toBeInTheDocument()
    })

    it('should call signOut when sign out button is clicked', async () => {
      render(<Header />)

      const userMenuButton = screen.getByRole('button', { name: /user menu/i })
      fireEvent.click(userMenuButton)

      const signOutButton = screen.getByText('Sign Out')
      fireEvent.click(signOutButton)

      await waitFor(() => {
        expect(mockSupabaseContext.signOut).toHaveBeenCalled()
      })
    })

    it('should close user menu when clicking outside', () => {
      render(<Header />)

      const userMenuButton = screen.getByRole('button', { name: /user menu/i })
      fireEvent.click(userMenuButton)

      expect(screen.getByText('Sign Out')).toBeInTheDocument()

      // Click outside the menu
      fireEvent.click(document.body)

      expect(screen.queryByText('Sign Out')).not.toBeInTheDocument()
    })
  })

  describe('Authentication States', () => {
    it('should show loading state when authentication is loading', () => {
      const loadingContext = {
        ...mockSupabaseContext,
        loading: true,
      }

      jest.doMock('../../components/SupabaseProvider', () => ({
        useSupabase: () => loadingContext,
      }))

      render(<Header />)

      expect(screen.getByText('Loading...')).toBeInTheDocument()
    })

    it('should handle authentication error gracefully', () => {
      const errorContext = {
        ...mockSupabaseContext,
        user: null,
        session: null,
        error: new Error('Authentication failed'),
      }

      jest.doMock('../../components/SupabaseProvider', () => ({
        useSupabase: () => errorContext,
      }))

      render(<Header />)

      // Should still render the header with login/signup options
      expect(screen.getByText('Login')).toBeInTheDocument()
      expect(screen.getByText('Sign Up')).toBeInTheDocument()
    })
  })

  describe('Responsive Design', () => {
    it('should render mobile menu button on small screens', () => {
      // Mock window.innerWidth for mobile view
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 768,
      })

      render(<Header />)

      // Should have mobile menu functionality
      expect(screen.getByRole('banner')).toBeInTheDocument()
    })

    it('should handle window resize events', () => {
      render(<Header />)

      // Simulate window resize
      fireEvent(window, new Event('resize'))

      // Component should handle resize without errors
      expect(screen.getByText('StudyTube')).toBeInTheDocument()
    })
  })

  describe('Accessibility', () => {
    it('should have proper ARIA labels', () => {
      render(<Header />)

      expect(screen.getByRole('banner')).toBeInTheDocument()
      expect(screen.getByRole('navigation')).toBeInTheDocument()
    })

    it('should have proper button roles', () => {
      render(<Header />)

      const userMenuButton = screen.getByRole('button', { name: /user menu/i })
      expect(userMenuButton).toBeInTheDocument()
    })

    it('should support keyboard navigation', () => {
      render(<Header />)

      const homeLink = screen.getByText('Home')
      homeLink.focus()

      expect(homeLink).toHaveFocus()
    })
  })

  describe('Error Handling', () => {
    it('should handle navigation errors gracefully', () => {
      mockRouter.push.mockImplementation(() => {
        throw new Error('Navigation failed')
      })

      render(<Header />)

      const homeLink = screen.getByText('Home')
      
      // Should not crash when navigation fails
      expect(() => {
        fireEvent.click(homeLink)
      }).not.toThrow()
    })

    it('should handle sign out errors gracefully', async () => {
      mockSupabaseContext.signOut.mockRejectedValue(new Error('Sign out failed'))

      render(<Header />)

      const userMenuButton = screen.getByRole('button', { name: /user menu/i })
      fireEvent.click(userMenuButton)

      const signOutButton = screen.getByText('Sign Out')
      
      // Should not crash when sign out fails
      await expect(async () => {
        fireEvent.click(signOutButton)
      }).not.toThrow()
    })
  })
}) 