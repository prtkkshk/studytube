import React from 'react'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { Header } from '../../components/Header'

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

describe('Logo in Header Component', () => {
  it('should display the logo image', () => {
    render(<Header />)
    
    const logoImage = screen.getByAltText('StudyTube Logo')
    expect(logoImage).toBeInTheDocument()
    expect(logoImage).toHaveAttribute('src', '/logo.png')
  })

  it('should have proper styling for the logo', () => {
    render(<Header />)
    
    const logoImage = screen.getByAltText('StudyTube Logo')
    expect(logoImage).toHaveClass('w-8', 'h-8', 'rounded-lg')
  })

  it('should be part of the navigation link', () => {
    render(<Header />)
    
    const logoLink = screen.getByRole('link', { name: /studytube logo/i })
    expect(logoLink).toBeInTheDocument()
    expect(logoLink).toHaveAttribute('href', '/')
  })
}) 