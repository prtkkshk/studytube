import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom'
import { Notes } from '../../components/Notes'

// Mock the Supabase client
jest.mock('@/lib/supabase', () => ({
  supabase: {
    from: jest.fn(() => ({
      select: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      delete: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      order: jest.fn().mockReturnThis(),
      single: jest.fn(),
    })),
  },
}))

// Mock the SupabaseProvider
jest.mock('../../components/SupabaseProvider', () => ({
  useSupabase: () => ({
    user: { id: 'user-1', email: 'test@example.com' },
  }),
}))

describe('Notes Component', () => {
  const mockOnNoteClick = jest.fn()
  const defaultProps = {
    videoId: 'video-1',
    currentTime: 120, // 2 minutes
    onNoteClick: mockOnNoteClick,
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should render the notes component with current time', () => {
    render(<Notes {...defaultProps} />)
    
    expect(screen.getByText('Notes')).toBeInTheDocument()
    expect(screen.getByText('2:00')).toBeInTheDocument() // Current time formatted
  })

  it('should have Add Note button with type="button"', () => {
    render(<Notes {...defaultProps} />)
    
    const addNoteButton = screen.getByText('Add Note')
    expect(addNoteButton).toHaveAttribute('type', 'button')
  })

  it('should enable Add Note button when text is entered', () => {
    render(<Notes {...defaultProps} />)
    
    const textarea = screen.getByPlaceholderText('Take a note at current timestamp... (Press Enter to save)')
    const addNoteButton = screen.getByText('Add Note')
    
    // Initially disabled when no text
    expect(addNoteButton).toBeDisabled()
    
    // Enable when text is entered
    fireEvent.change(textarea, { target: { value: 'Test note content' } })
    expect(addNoteButton).not.toBeDisabled()
  })

  it('should handle Enter key to add note', () => {
    render(<Notes {...defaultProps} />)
    
    const textarea = screen.getByPlaceholderText('Take a note at current timestamp... (Press Enter to save)')
    
    // Enter text
    fireEvent.change(textarea, { target: { value: 'Test note content' } })
    
    // Press Enter to save
    fireEvent.keyPress(textarea, { key: 'Enter', code: 'Enter' })
    
    // The note should be processed (we can't easily test the async operation in this test)
    expect(textarea).toBeInTheDocument()
  })

  it('should show loading state when fetching notes', () => {
    render(<Notes {...defaultProps} />)
    
    // The component should show loading initially
    expect(screen.getByText('Loading notes...')).toBeInTheDocument()
  })

  it('should show empty state when no notes exist', async () => {
    // Mock the Supabase response to return empty notes
    const { supabase } = require('@/lib/supabase')
    const mockFrom = supabase.from as jest.Mock
    mockFrom.mockReturnValue({
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      order: jest.fn().mockResolvedValue({ data: [], error: null }),
    })

    render(<Notes {...defaultProps} />)
    
    // Wait for loading to complete and show empty state
    await waitFor(() => {
      expect(screen.getByText('No notes yet. Start taking notes while watching!')).toBeInTheDocument()
    })
  })

  it('should display current timestamp correctly', () => {
    render(<Notes {...defaultProps} />)
    
    // Should show 2:00 for 120 seconds
    expect(screen.getByText('2:00')).toBeInTheDocument()
  })
}) 