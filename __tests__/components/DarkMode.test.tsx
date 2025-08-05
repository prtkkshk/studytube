import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import { ThemeProvider, useTheme } from '../../components/ThemeProvider'
import { Header } from '../../components/Header'
import { StudyPlanCard } from '../../components/StudyPlanCard'
import { createMockStudyPlan } from '../utils/test-utils'

// Mock the Supabase client
jest.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      signOut: jest.fn(),
    },
  },
}))

// Mock the SupabaseProvider
jest.mock('../../components/SupabaseProvider', () => ({
  useSupabase: () => ({
    user: { id: 'user-1', email: 'test@example.com' },
  }),
}))

// Mock Next.js Link
jest.mock('next/link', () => {
  return function MockLink({ children, href }: any) {
    return <a href={href}>{children}</a>
  }
})

// Test component to verify theme context
function TestComponent() {
  const { theme, toggleTheme } = useTheme()
  return (
    <div>
      <span data-testid="current-theme">{theme}</span>
      <button onClick={toggleTheme} data-testid="toggle-theme">
        Toggle Theme
      </button>
    </div>
  )
}

describe('Dark Mode Functionality', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear()
    // Reset document classes
    document.documentElement.classList.remove('light', 'dark')
  })

  describe('ThemeProvider', () => {
    it('should provide theme context', () => {
      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      )

      expect(screen.getByTestId('current-theme')).toBeInTheDocument()
      expect(screen.getByTestId('toggle-theme')).toBeInTheDocument()
    })

    it('should default to light theme', () => {
      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      )

      expect(screen.getByTestId('current-theme')).toHaveTextContent('light')
      expect(document.documentElement).toHaveClass('light')
    })

    it('should toggle between light and dark themes', () => {
      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      )

      const toggleButton = screen.getByTestId('toggle-theme')
      
      // Should start with light theme
      expect(screen.getByTestId('current-theme')).toHaveTextContent('light')
      expect(document.documentElement).toHaveClass('light')
      
      // Toggle to dark theme
      fireEvent.click(toggleButton)
      expect(screen.getByTestId('current-theme')).toHaveTextContent('dark')
      expect(document.documentElement).toHaveClass('dark')
      
      // Toggle back to light theme
      fireEvent.click(toggleButton)
      expect(screen.getByTestId('current-theme')).toHaveTextContent('light')
      expect(document.documentElement).toHaveClass('light')
    })

    it('should persist theme preference in localStorage', () => {
      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      )

      const toggleButton = screen.getByTestId('toggle-theme')
      
      // Toggle to dark theme
      fireEvent.click(toggleButton)
      expect(localStorage.getItem('theme')).toBe('dark')
      
      // Toggle back to light theme
      fireEvent.click(toggleButton)
      expect(localStorage.getItem('theme')).toBe('light')
    })
  })

  describe('Header Component Dark Mode', () => {
    it('should apply dark mode classes correctly', () => {
      render(
        <ThemeProvider>
          <Header />
        </ThemeProvider>
      )

      const header = screen.getByRole('banner')
      expect(header).toHaveClass('bg-white', 'dark:bg-gray-900')
    })

    it('should have proper dark mode text colors', () => {
      render(
        <ThemeProvider>
          <Header />
        </ThemeProvider>
      )

      const logoText = screen.getByText('StudyTube')
      expect(logoText).toHaveClass('text-gray-900', 'dark:text-white')
    })
  })

  describe('StudyPlanCard Component Dark Mode', () => {
    it('should apply dark mode classes correctly', () => {
      const mockPlan = createMockStudyPlan({
        id: 'plan-1',
        title: 'Test Plan',
        description: 'Test Description',
      })

      render(
        <ThemeProvider>
          <StudyPlanCard plan={mockPlan} />
        </ThemeProvider>
      )

      const card = screen.getByText('Test Plan').closest('.card')
      expect(card).toHaveClass('card')
      // The card class includes the dark mode styles via CSS classes
      expect(card).toBeInTheDocument()
    })

    it('should have proper dark mode text colors', () => {
      const mockPlan = createMockStudyPlan({
        id: 'plan-1',
        title: 'Test Plan',
        description: 'Test Description',
      })

      render(
        <ThemeProvider>
          <StudyPlanCard plan={mockPlan} />
        </ThemeProvider>
      )

      const title = screen.getByText('Test Plan')
      expect(title).toHaveClass('text-gray-900', 'dark:text-white')

      const description = screen.getByText('Test Description')
      expect(description).toHaveClass('text-gray-600', 'dark:text-gray-300')
    })
  })

  describe('System Preference Detection', () => {
    it('should detect system dark mode preference', () => {
      // Mock matchMedia to return dark mode preference
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: jest.fn().mockImplementation(query => ({
          matches: query === '(prefers-color-scheme: dark)',
          media: query,
          onchange: null,
          addListener: jest.fn(),
          removeListener: jest.fn(),
          addEventListener: jest.fn(),
          removeEventListener: jest.fn(),
          dispatchEvent: jest.fn(),
        })),
      })

      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      )

      // Should default to dark theme when system preference is dark
      expect(screen.getByTestId('current-theme')).toHaveTextContent('dark')
      expect(document.documentElement).toHaveClass('dark')
    })
  })
}) 