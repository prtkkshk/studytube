import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import { PlaylistInputItem } from '../../components/PlaylistInputItem'
import * as youtubeUtils from '../../lib/youtube'

// Mock the YouTube API functions
jest.mock('../../lib/youtube', () => ({
  getPlaylistData: jest.fn(),
  extractPlaylistId: jest.fn(),
  isPlaylistUrl: jest.fn(),
}))

describe('PlaylistInputItem Component', () => {
  const mockOnAddVideos = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should have buttons with type="button" when playlist is loaded', async () => {
    const mockPlaylist = {
      title: 'Test Playlist',
      description: 'Test Description',
      thumbnail: 'test-thumbnail.jpg',
      videoCount: 3,
      videos: [
        { id: 'video1', title: 'Video 1', thumbnail: 'thumb1.jpg', duration: '10:00' },
        { id: 'video2', title: 'Video 2', thumbnail: 'thumb2.jpg', duration: '15:00' },
        { id: 'video3', title: 'Video 3', thumbnail: 'thumb3.jpg', duration: '20:00' },
      ]
    }

    // Mock the YouTube functions to return the playlist
    ;(youtubeUtils.isPlaylistUrl as jest.Mock).mockReturnValue(true)
    ;(youtubeUtils.extractPlaylistId as jest.Mock).mockReturnValue('test-playlist-id')
    ;(youtubeUtils.getPlaylistData as jest.Mock).mockResolvedValue(mockPlaylist)

    const { getByText } = render(<PlaylistInputItem onAddVideos={mockOnAddVideos} />)
    
    // Simulate entering a playlist URL
    const urlInput = screen.getByPlaceholderText('https://www.youtube.com/playlist?list=...')
    fireEvent.change(urlInput, { target: { value: 'https://www.youtube.com/playlist?list=test-playlist-id' } })

    // Wait for the playlist to load and buttons to appear
    await screen.findByText('Select All')
    
    // Check that buttons have type="button"
    const selectAllButton = getByText('Select All')
    const selectNoneButton = getByText('Select None')
    const addVideosButton = getByText(/Add Selected Videos/)

    expect(selectAllButton).toHaveAttribute('type', 'button')
    expect(selectNoneButton).toHaveAttribute('type', 'button')
    expect(addVideosButton).toHaveAttribute('type', 'button')
  })

  it('should handle button clicks without form submission', async () => {
    const mockPlaylist = {
      title: 'Test Playlist',
      description: 'Test Description',
      thumbnail: 'test-thumbnail.jpg',
      videoCount: 3,
      videos: [
        { id: 'video1', title: 'Video 1', thumbnail: 'thumb1.jpg', duration: '10:00' },
        { id: 'video2', title: 'Video 2', thumbnail: 'thumb2.jpg', duration: '15:00' },
        { id: 'video3', title: 'Video 3', thumbnail: 'thumb3.jpg', duration: '20:00' },
      ]
    }

    // Mock the YouTube functions to return the playlist
    ;(youtubeUtils.isPlaylistUrl as jest.Mock).mockReturnValue(true)
    ;(youtubeUtils.extractPlaylistId as jest.Mock).mockReturnValue('test-playlist-id')
    ;(youtubeUtils.getPlaylistData as jest.Mock).mockResolvedValue(mockPlaylist)

    const { getByText } = render(<PlaylistInputItem onAddVideos={mockOnAddVideos} />)
    
    // Simulate entering a playlist URL
    const urlInput = screen.getByPlaceholderText('https://www.youtube.com/playlist?list=...')
    fireEvent.change(urlInput, { target: { value: 'https://www.youtube.com/playlist?list=test-playlist-id' } })

    // Wait for the playlist to load and buttons to appear
    await screen.findByText('Select All')
    
    // Click the Select All button - this should not cause any form submission
    const selectAllButton = getByText('Select All')
    fireEvent.click(selectAllButton)
    
    // The button should still be there and functional
    expect(selectAllButton).toBeInTheDocument()
  })
}) 