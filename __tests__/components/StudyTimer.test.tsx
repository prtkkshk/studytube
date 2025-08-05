import React from 'react'
import { render, screen, fireEvent, act } from '@testing-library/react'
import '@testing-library/jest-dom'
import { StudyTimer } from '../../components/StudyTimer'

describe('StudyTimer Component', () => {
  const mockOnSessionEnd = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    jest.useFakeTimers()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('should render the timer with initial state', () => {
    render(<StudyTimer onSessionEnd={mockOnSessionEnd} />)
    
    expect(screen.getByText('0:00')).toBeInTheDocument()
    expect(screen.getByText('Start Session')).toBeInTheDocument()
  })

  it('should start the timer when Start Session is clicked', () => {
    render(<StudyTimer onSessionEnd={mockOnSessionEnd} />)
    
    const startButton = screen.getByText('Start Session')
    fireEvent.click(startButton)
    
    expect(screen.getByText('Pause')).toBeInTheDocument()
    expect(screen.getByText('Stop')).toBeInTheDocument()
    expect(screen.queryByText('Start Session')).not.toBeInTheDocument()
  })

  it('should pause and resume the timer', () => {
    render(<StudyTimer onSessionEnd={mockOnSessionEnd} />)
    
    // Start the timer
    fireEvent.click(screen.getByText('Start Session'))
    
    // Pause the timer
    fireEvent.click(screen.getByText('Pause'))
    expect(screen.getByText('Resume')).toBeInTheDocument()
    expect(screen.getByText('⏸️ Session Paused')).toBeInTheDocument()
    
    // Resume the timer
    fireEvent.click(screen.getByText('Resume'))
    expect(screen.getByText('Pause')).toBeInTheDocument()
    expect(screen.queryByText('⏸️ Session Paused')).not.toBeInTheDocument()
  })

  it('should stop the timer and call onSessionEnd', () => {
    render(<StudyTimer onSessionEnd={mockOnSessionEnd} />)
    
    // Start the timer
    fireEvent.click(screen.getByText('Start Session'))
    
    // Stop the timer
    fireEvent.click(screen.getByText('Stop'))
    
    expect(screen.getByText('Start Session')).toBeInTheDocument()
    expect(mockOnSessionEnd).toHaveBeenCalledWith(0, 0, 0)
  })

  it('should not show reset button', () => {
    render(<StudyTimer onSessionEnd={mockOnSessionEnd} />)
    
    // Start the timer to have some time
    fireEvent.click(screen.getByText('Start Session'))
    
    // Advance time
    act(() => {
      jest.advanceTimersByTime(5000) // 5 seconds
    })
    
    // Should not have a reset button
    expect(screen.queryByText('Reset')).not.toBeInTheDocument()
  })

  it('should reset timer when starting a new session', () => {
    render(<StudyTimer onSessionEnd={mockOnSessionEnd} />)
    
    // Start the timer
    fireEvent.click(screen.getByText('Start Session'))
    
    // Advance time
    act(() => {
      jest.advanceTimersByTime(5000) // 5 seconds
    })
    
    // Stop the timer
    fireEvent.click(screen.getByText('Stop'))
    
    // Start a new session
    fireEvent.click(screen.getByText('Start Session'))
    
    // Timer should be reset to 0:00
    expect(screen.getByText('0:00')).toBeInTheDocument()
  })

  it('should display session start time', () => {
    render(<StudyTimer onSessionEnd={mockOnSessionEnd} />)
    
    // Start the timer
    fireEvent.click(screen.getByText('Start Session'))
    
    // Should show session started time
    expect(screen.getByText(/Session started:/)).toBeInTheDocument()
  })

  it('should display pause information', () => {
    render(<StudyTimer onSessionEnd={mockOnSessionEnd} />)
    
    // Start the timer
    fireEvent.click(screen.getByText('Start Session'))
    
    // Pause the timer
    fireEvent.click(screen.getByText('Pause'))
    
    // Should show pause information
    expect(screen.getByText('⏸️ Session Paused')).toBeInTheDocument()
  })
}) 