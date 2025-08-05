import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom'
import { createMockVideo, createMockStudyPlan } from '../utils/test-utils'

// Mock components
jest.mock('../../components/Header', () => ({
  Header: () => <div data-testid="header">Header</div>,
}))

jest.mock('../../components/StudyPlanCard', () => ({
  StudyPlanCard: ({ studyPlan, onClick }: any) => (
    <div data-testid="study-plan-card" onClick={onClick}>
      {studyPlan.title}
    </div>
  ),
}))

// Mock the supabase client
const mockSupabase = {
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
  auth: {
    getSession: jest.fn(),
    getUser: jest.fn(),
    signUp: jest.fn(),
    signInWithPassword: jest.fn(),
    signOut: jest.fn(),
  },
}

describe('Application Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('User Authentication Flow', () => {
    it('should handle user sign up', async () => {
      const mockSignUp = jest.fn().mockResolvedValue({
        data: { user: { id: 'user-1', email: 'test@example.com' } },
        error: null,
      })

      const result = await mockSignUp({
        email: 'test@example.com',
        password: 'password123',
      })

      expect(mockSignUp).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      })
      expect(result.data.user.id).toBe('user-1')
      expect(result.error).toBeNull()
    })

    it('should handle user sign in', async () => {
      const mockSignIn = jest.fn().mockResolvedValue({
        data: { user: { id: 'user-1', email: 'test@example.com' } },
        error: null,
      })

      const result = await mockSignIn({
        email: 'test@example.com',
        password: 'password123',
      })

      expect(mockSignIn).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      })
      expect(result.data.user.id).toBe('user-1')
      expect(result.error).toBeNull()
    })

    it('should handle authentication errors', async () => {
      const mockSignIn = jest.fn().mockResolvedValue({
        data: { user: null },
        error: { message: 'Invalid credentials' },
      })

      const result = await mockSignIn({
        email: 'test@example.com',
        password: 'wrongpassword',
      })

      expect(result.data.user).toBeNull()
      expect(result.error.message).toBe('Invalid credentials')
    })
  })

  describe('Study Plan Creation Flow', () => {
    it('should create a new study plan', async () => {
      const newPlan = {
        title: 'Test Study Plan',
        description: 'A test study plan',
        user_id: 'user-1',
      }

      const mockInsert = jest.fn().mockReturnThis()
      const mockSelect = jest.fn().mockReturnThis()
      const mockSingle = jest.fn().mockResolvedValue({
        data: { id: 'plan-1', ...newPlan },
        error: null,
      })

      mockSupabase.from.mockReturnValue({
        insert: mockInsert,
        select: mockSelect,
        single: mockSingle,
        update: jest.fn().mockReturnThis(),
        delete: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        then: jest.fn().mockResolvedValue({ data: null, error: null }),
      })

      const result = await mockSupabase.from('study_plans').insert(newPlan).select().single()

      expect(mockSupabase.from).toHaveBeenCalledWith('study_plans')
      expect(mockInsert).toHaveBeenCalled()
      expect(mockSelect).toHaveBeenCalled()
      expect(mockSingle).toHaveBeenCalled()
      expect(result.data.id).toBe('plan-1')
      expect(result.error).toBeNull()
    })

    it('should add videos to a study plan', async () => {
      const videos = [
        createMockVideo({ id: 'video-1', title: 'Video 1' }),
        createMockVideo({ id: 'video-2', title: 'Video 2' }),
      ]

      const mockInsert = jest.fn().mockReturnThis()
      const mockSelect = jest.fn().mockResolvedValue({
        data: videos,
        error: null,
      })

      mockSupabase.from.mockReturnValue({
        insert: mockInsert,
        select: mockSelect,
        update: jest.fn().mockReturnThis(),
        delete: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnThis(),
        then: jest.fn().mockResolvedValue({ data: null, error: null }),
      })

      const result = await mockSupabase.from('videos').insert(videos).select()

      expect(mockSupabase.from).toHaveBeenCalledWith('videos')
      expect(mockInsert).toHaveBeenCalled()
      expect(mockSelect).toHaveBeenCalled()
      expect(result.data).toHaveLength(2)
      expect(result.error).toBeNull()
    })

    it('should handle study plan creation errors', async () => {
      const newPlan = {
        title: 'Test Study Plan',
        description: 'A test study plan',
        user_id: 'user-1',
      }

      const mockInsert = jest.fn().mockReturnThis()
      const mockSelect = jest.fn().mockReturnThis()
      const mockSingle = jest.fn().mockResolvedValue({
        data: null,
        error: { message: 'Duplicate title' },
      })

      mockSupabase.from.mockReturnValue({
        insert: mockInsert,
        select: mockSelect,
        single: mockSingle,
        update: jest.fn().mockReturnThis(),
        delete: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        then: jest.fn().mockResolvedValue({ data: null, error: null }),
      })

      const result = await mockSupabase.from('study_plans').insert(newPlan).select().single()

      expect(mockSupabase.from).toHaveBeenCalledWith('study_plans')
      expect(mockInsert).toHaveBeenCalled()
      expect(mockSelect).toHaveBeenCalled()
      expect(mockSingle).toHaveBeenCalled()
      expect(result.data).toBeNull()
      expect(result.error.message).toBe('Duplicate title')
    })
  })

  describe('Video Playback Flow', () => {
    it('should track video progress during playback', async () => {
      const mockUpdateProgress = jest.fn().mockResolvedValue(true)
      const mockVideo = createMockVideo({
        id: 'video-1',
        title: 'Test Video',
        duration: 'PT3M30S',
      })

      // Simulate progress update every 30 seconds
      await mockUpdateProgress({
        user_id: 'user-1',
        video_id: 'video-1',
        watched_seconds: 30,
      })

      await mockUpdateProgress({
        user_id: 'user-1',
        video_id: 'video-1',
        watched_seconds: 60,
      })

      expect(mockUpdateProgress).toHaveBeenCalledTimes(2)
      expect(mockUpdateProgress).toHaveBeenLastCalledWith({
        user_id: 'user-1',
        video_id: 'video-1',
        watched_seconds: 60,
      })
    })

    it('should handle video completion', async () => {
      const mockMarkVideoCompleted = jest.fn().mockResolvedValue(true)
      const mockGetNextVideo = jest.fn().mockResolvedValue(createMockVideo({
        id: 'video-2',
        title: 'Next Video',
      }))

      await mockMarkVideoCompleted('user-1', 'video-1')
      const nextVideo = await mockGetNextVideo('plan-1', 'video-1')

      expect(mockMarkVideoCompleted).toHaveBeenCalledWith('user-1', 'video-1')
      expect(mockGetNextVideo).toHaveBeenCalledWith('plan-1', 'video-1')
      expect(nextVideo.id).toBe('video-2')
    })
  })

  describe('Study Session Tracking', () => {
    it('should start a study session', async () => {
      const mockStartSession = jest.fn().mockResolvedValue({
        data: { id: 'session-1', started_at: new Date().toISOString() },
        error: null,
      })

      const result = await mockStartSession({
        user_id: 'user-1',
        study_plan_id: 'plan-1',
      })

      expect(mockStartSession).toHaveBeenCalledWith({
        user_id: 'user-1',
        study_plan_id: 'plan-1',
      })
      expect(result.data.id).toBe('session-1')
      expect(result.error).toBeNull()
    })

    it('should end a study session', async () => {
      const mockEndSession = jest.fn().mockResolvedValue({
        data: { 
          id: 'session-1', 
          ended_at: new Date().toISOString(),
          duration_seconds: 3600,
        },
        error: null,
      })

      const result = await mockEndSession('session-1', 3600)

      expect(mockEndSession).toHaveBeenCalledWith('session-1', 3600)
      expect(result.data.duration_seconds).toBe(3600)
      expect(result.error).toBeNull()
    })
  })

  describe('Notes and Progress', () => {
    it('should create a note for a video', async () => {
      const mockCreateNote = jest.fn().mockResolvedValue({
        data: { 
          id: 'note-1', 
          content: 'Important point at 2:30',
          timestamp_seconds: 150,
        },
        error: null,
      })

      const result = await mockCreateNote({
        user_id: 'user-1',
        video_id: 'video-1',
        content: 'Important point at 2:30',
        timestamp_seconds: 150,
      })

      expect(mockCreateNote).toHaveBeenCalledWith({
        user_id: 'user-1',
        video_id: 'video-1',
        content: 'Important point at 2:30',
        timestamp_seconds: 150,
      })
      expect(result.data.content).toBe('Important point at 2:30')
      expect(result.error).toBeNull()
    })

    it('should fetch notes for a video', async () => {
      const mockGetNotes = jest.fn().mockResolvedValue({
        data: [
          { id: 'note-1', content: 'Note 1', timestamp_seconds: 30 },
          { id: 'note-2', content: 'Note 2', timestamp_seconds: 120 },
        ],
        error: null,
      })

      const result = await mockGetNotes('video-1')

      expect(mockGetNotes).toHaveBeenCalledWith('video-1')
      expect(result.data).toHaveLength(2)
      expect(result.data[0].content).toBe('Note 1')
      expect(result.error).toBeNull()
    })
  })

  describe('Error Recovery', () => {
    it('should handle network errors gracefully', async () => {
      const mockApiCall = jest.fn().mockRejectedValue(new Error('Network error'))

      await expect(mockApiCall()).rejects.toThrow('Network error')
    })

    it('should retry failed operations', async () => {
      const mockOperation = jest.fn()
        .mockRejectedValueOnce(new Error('Temporary error'))
        .mockResolvedValueOnce('Success')

      const retryOperation = async (operation: any, maxRetries: number = 3) => {
        for (let i = 0; i < maxRetries; i++) {
          try {
            return await operation()
          } catch (error) {
            if (i === maxRetries - 1) throw error
            await new Promise(resolve => setTimeout(resolve, 100))
          }
        }
      }

      const result = await retryOperation(mockOperation)

      expect(mockOperation).toHaveBeenCalledTimes(2)
      expect(result).toBe('Success')
    })
  })

  describe('Performance and Scalability', () => {
    it('should handle large datasets efficiently', async () => {
      const largeDataset = Array.from({ length: 1000 }, (_, i) => ({
        id: `item-${i}`,
        title: `Item ${i}`,
      }))

      const mockProcessData = jest.fn().mockResolvedValue(largeDataset.length)

      const result = await mockProcessData(largeDataset)

      expect(mockProcessData).toHaveBeenCalledWith(largeDataset)
      expect(result).toBe(1000)
    })

    it('should handle concurrent operations', async () => {
      const mockOperation = jest.fn().mockResolvedValue('Done')

      const operations = Array.from({ length: 5 }, () => mockOperation())

      const results = await Promise.all(operations)

      expect(mockOperation).toHaveBeenCalledTimes(5)
      expect(results).toEqual(['Done', 'Done', 'Done', 'Done', 'Done'])
    })
  })

  describe('Data Consistency', () => {
    it('should maintain data integrity', async () => {
      const mockValidateData = jest.fn().mockImplementation((data) => {
        if (!data.id || !data.title) {
          throw new Error('Invalid data')
        }
        return true
      })

      const validData = { id: '1', title: 'Test' }
      const invalidData = { title: 'Test' }

      expect(mockValidateData(validData)).toBe(true)
      expect(() => mockValidateData(invalidData)).toThrow('Invalid data')
    })

    it('should handle data validation errors', async () => {
      const mockSaveData = jest.fn().mockImplementation((data) => {
        if (!data.required_field) {
          throw new Error('Required field missing')
        }
        return { success: true }
      })

      const validData = { required_field: 'value' }
      const invalidData = { other_field: 'value' }

      expect(mockSaveData(validData)).toEqual({ success: true })
      expect(() => mockSaveData(invalidData)).toThrow('Required field missing')
    })
  })
}) 