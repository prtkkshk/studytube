import { fetchVideoData, fetchPlaylistData, extractVideoIdFromUrl, extractPlaylistIdFromUrl } from '../../lib/youtube'
import { mockFetch, mockFetchError } from '../utils/test-utils'

// Mock environment variables
const originalEnv = process.env

beforeEach(() => {
  jest.resetModules()
  process.env = { ...originalEnv }
  process.env.NEXT_PUBLIC_YOUTUBE_API_KEY = 'test-api-key'
})

afterEach(() => {
  process.env = originalEnv
  jest.clearAllMocks()
})

describe('YouTube API', () => {
  describe('fetchVideoData', () => {
    it('should fetch video data successfully', async () => {
      const mockResponse = {
        items: [{
          id: 'dQw4w9WgXcQ',
          snippet: {
            title: 'Test Video Title',
            thumbnails: {
              medium: { url: 'https://example.com/thumbnail.jpg' }
            }
          },
          contentDetails: {
            duration: 'PT3M30S'
          }
        }]
      }

      mockFetch(mockResponse)

      const result = await fetchVideoData('dQw4w9WgXcQ')

      expect(result).toEqual({
        id: 'dQw4w9WgXcQ',
        title: 'Test Video Title',
        thumbnail: 'https://example.com/thumbnail.jpg',
        duration: 'PT3M30S',
        duration_seconds: 210
      })

      expect(global.fetch).toHaveBeenCalledWith(
        'https://www.googleapis.com/youtube/v3/videos?id=dQw4w9WgXcQ&part=snippet,contentDetails&key=test-api-key'
      )
    })

    it('should handle API errors', async () => {
      mockFetchError(404, 'Not Found')

      await expect(fetchVideoData('invalid-id')).rejects.toThrow('Failed to fetch video data')
    })

    it('should handle empty response', async () => {
      mockFetch({ items: [] })

      await expect(fetchVideoData('dQw4w9WgXcQ')).rejects.toThrow('Video not found')
    })

    it('should handle missing API key', async () => {
      delete process.env.NEXT_PUBLIC_YOUTUBE_API_KEY

      await expect(fetchVideoData('dQw4w9WgXcQ')).rejects.toThrow('YouTube API key not configured')
    })

    it('should handle network errors', async () => {
      global.fetch = jest.fn().mockRejectedValue(new Error('Network error'))

      await expect(fetchVideoData('dQw4w9WgXcQ')).rejects.toThrow('Network error')
    })

    it('should handle malformed response', async () => {
      mockFetch({ items: [{ id: 'dQw4w9WgXcQ' }] }) // Missing required fields

      await expect(fetchVideoData('dQw4w9WgXcQ')).rejects.toThrow('Invalid video data')
    })
  })

  describe('fetchPlaylistData', () => {
    it('should fetch playlist data successfully', async () => {
      const mockPlaylistResponse = {
        items: [{
          id: 'PL1234567890',
          snippet: {
            title: 'Test Playlist',
            description: 'A test playlist description',
            thumbnails: {
              medium: { url: 'https://example.com/playlist-thumbnail.jpg' }
            }
          },
          contentDetails: {
            itemCount: 5
          }
        }]
      }

      const mockPlaylistItemsResponse = {
        items: [
          {
            snippet: {
              resourceId: { videoId: 'dQw4w9WgXcQ' },
              title: 'Test Video 1',
              thumbnails: {
                medium: { url: 'https://example.com/thumb1.jpg' }
              }
            },
            contentDetails: {
              duration: 'PT3M30S'
            }
          },
          {
            snippet: {
              resourceId: { videoId: 'abc123def45' },
              title: 'Test Video 2',
              thumbnails: {
                medium: { url: 'https://example.com/thumb2.jpg' }
              }
            },
            contentDetails: {
              duration: 'PT5M15S'
            }
          }
        ]
      }

      global.fetch = jest.fn()
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockPlaylistResponse)
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockPlaylistItemsResponse)
        })

      const result = await fetchPlaylistData('PL1234567890')

      expect(result).toEqual({
        id: 'PL1234567890',
        title: 'Test Playlist',
        description: 'A test playlist description',
        thumbnail: 'https://example.com/playlist-thumbnail.jpg',
        videoCount: 5,
        videos: [
          {
            id: 'dQw4w9WgXcQ',
            title: 'Test Video 1',
            thumbnail: 'https://example.com/thumb1.jpg',
            duration: 'PT3M30S',
            duration_seconds: 210
          },
          {
            id: 'abc123def45',
            title: 'Test Video 2',
            thumbnail: 'https://example.com/thumb2.jpg',
            duration: 'PT5M15S',
            duration_seconds: 315
          }
        ]
      })

      expect(global.fetch).toHaveBeenCalledTimes(2)
    })

    it('should handle playlist API errors', async () => {
      mockFetchError(404, 'Playlist not found')

      await expect(fetchPlaylistData('invalid-playlist')).rejects.toThrow('Failed to fetch playlist data')
    })

    it('should handle empty playlist', async () => {
      const mockResponse = { items: [] }
      mockFetch(mockResponse)

      await expect(fetchPlaylistData('PL1234567890')).rejects.toThrow('Playlist not found')
    })

    it('should handle missing API key for playlist', async () => {
      delete process.env.NEXT_PUBLIC_YOUTUBE_API_KEY

      await expect(fetchPlaylistData('PL1234567890')).rejects.toThrow('YouTube API key not configured')
    })

    it('should handle playlist items API errors', async () => {
      global.fetch = jest.fn()
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({
            items: [{
              id: 'PL1234567890',
              snippet: { title: 'Test Playlist' },
              contentDetails: { itemCount: 5 }
            }]
          })
        })
        .mockResolvedValueOnce({
          ok: false,
          status: 404,
          statusText: 'Not Found'
        })

      await expect(fetchPlaylistData('PL1234567890')).rejects.toThrow('Failed to fetch playlist items')
    })
  })

  describe('extractVideoIdFromUrl', () => {
    it('should extract video ID from various URL formats', () => {
      expect(extractVideoIdFromUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
      expect(extractVideoIdFromUrl('https://youtu.be/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
      expect(extractVideoIdFromUrl('https://www.youtube.com/embed/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
      expect(extractVideoIdFromUrl('https://www.youtube.com/v/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
    })

    it('should return null for invalid URLs', () => {
      expect(extractVideoIdFromUrl('https://www.youtube.com/')).toBeNull()
      expect(extractVideoIdFromUrl('https://example.com')).toBeNull()
      expect(extractVideoIdFromUrl('')).toBeNull()
      expect(extractVideoIdFromUrl('not a url')).toBeNull()
    })

    it('should handle URLs with additional parameters', () => {
      expect(extractVideoIdFromUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=30s')).toBe('dQw4w9WgXcQ')
      expect(extractVideoIdFromUrl('https://youtu.be/dQw4w9WgXcQ?t=30s')).toBe('dQw4w9WgXcQ')
    })
  })

  describe('extractPlaylistIdFromUrl', () => {
    it('should extract playlist ID from playlist URLs', () => {
      expect(extractPlaylistIdFromUrl('https://www.youtube.com/playlist?list=PL1234567890')).toBe('PL1234567890')
      expect(extractPlaylistIdFromUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=PL1234567890')).toBe('PL1234567890')
    })

    it('should return null for URLs without playlist parameter', () => {
      expect(extractPlaylistIdFromUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBeNull()
      expect(extractPlaylistIdFromUrl('https://www.youtube.com/')).toBeNull()
      expect(extractPlaylistIdFromUrl('https://example.com')).toBeNull()
      expect(extractPlaylistIdFromUrl('')).toBeNull()
    })

    it('should handle URLs with additional parameters', () => {
      expect(extractPlaylistIdFromUrl('https://www.youtube.com/playlist?list=PL1234567890&index=1')).toBe('PL1234567890')
      expect(extractPlaylistIdFromUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=PL1234567890&t=30s')).toBe('PL1234567890')
    })
  })
}) 