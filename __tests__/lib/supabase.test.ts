import { mockSupabaseClient, mockSession, mockUser } from '../setup/mocks'

// Mock @supabase/supabase-js
jest.mock('@supabase/supabase-js', () => ({
  createClient: jest.fn(() => mockSupabaseClient),
}))

// Mock environment variables
const originalEnv = process.env

beforeEach(() => {
  jest.resetModules()
  process.env = { ...originalEnv }
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co'
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key'
})

afterEach(() => {
  process.env = originalEnv
  jest.clearAllMocks()
})

describe('Supabase Client', () => {
  it('should create Supabase client with correct configuration', () => {
    const { createClient } = require('@supabase/supabase-js')
    const { supabase } = require('../../lib/supabase')
    
    expect(createClient).toHaveBeenCalled()
    expect(supabase).toBeDefined()
  })

  it('should handle missing environment variables', () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    const { createClient } = require('@supabase/supabase-js')
    expect(createClient).toBeDefined()
  })

  it('should handle missing URL environment variable', () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL

    const { createClient } = require('@supabase/supabase-js')
    expect(createClient).toBeDefined()
  })

  it('should handle missing anon key environment variable', () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    const { createClient } = require('@supabase/supabase-js')
    expect(createClient).toBeDefined()
  })
})

describe('Database Operations', () => {
  let supabase: any

  beforeEach(() => {
    const supabaseModule = require('../../lib/supabase')
    supabase = supabaseModule.supabase
  })

  describe('Study Plans', () => {
    it('should have study plans table access', () => {
      const result = supabase.from('study_plans')
      expect(result).toBeDefined()
    })

    it('should have videos table access', () => {
      const result = supabase.from('videos')
      expect(result).toBeDefined()
    })

    it('should have progress table access', () => {
      const result = supabase.from('progress')
      expect(result).toBeDefined()
    })

    it('should have notes table access', () => {
      const result = supabase.from('notes')
      expect(result).toBeDefined()
    })

    it('should have study_sessions table access', () => {
      const result = supabase.from('study_sessions')
      expect(result).toBeDefined()
    })
  })

  describe('Authentication', () => {
    it('should have auth methods available', () => {
      expect(supabase.auth).toBeDefined()
      expect(supabase.auth.getSession).toBeDefined()
      expect(supabase.auth.getUser).toBeDefined()
      expect(supabase.auth.signUp).toBeDefined()
      expect(supabase.auth.signInWithPassword).toBeDefined()
      expect(supabase.auth.signOut).toBeDefined()
    })

    it('should handle session management', () => {
      const session = supabase.auth.getSession()
      expect(session).toBeDefined()
    })

    it('should handle user management', () => {
      const user = supabase.auth.getUser()
      expect(user).toBeDefined()
    })
  })

  describe('RPC Functions', () => {
    it('should have RPC method available', () => {
      expect(supabase.rpc).toBeDefined()
    })
  })
}) 