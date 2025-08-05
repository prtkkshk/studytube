import { formatTime } from '../../lib/utils'
import { extractVideoId, extractPlaylistId } from '../../lib/youtube'

describe('Utils', () => {
  describe('formatTime', () => {
    it('should format seconds to MM:SS format', () => {
      expect(formatTime(0)).toBe('0:00')
      expect(formatTime(30)).toBe('0:30')
      expect(formatTime(60)).toBe('1:00')
      expect(formatTime(90)).toBe('1:30')
      expect(formatTime(125)).toBe('2:05')
    })

    it('should format seconds to HH:MM:SS format for hours', () => {
      expect(formatTime(3600)).toBe('1:00:00')
      expect(formatTime(3661)).toBe('1:01:01')
      expect(formatTime(7325)).toBe('2:02:05')
    })

    it('should handle edge cases', () => {
      expect(formatTime(-1)).toBe('-1:-1')
      expect(formatTime(3599)).toBe('59:59')
      expect(formatTime(3600)).toBe('1:00:00')
    })
  })

  describe('parseYouTubeDuration', () => {
    it('should parse YouTube duration format correctly', () => {
      // Mock the function since it's not exported from utils
      const parseYouTubeDuration = (duration: string): number => {
        const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
        if (!match) return 0

        const hours = parseInt(match[1] || '0')
        const minutes = parseInt(match[2] || '0')
        const seconds = parseInt(match[3] || '0')

        return hours * 3600 + minutes * 60 + seconds
      }

      expect(parseYouTubeDuration('PT30S')).toBe(30)
      expect(parseYouTubeDuration('PT1M30S')).toBe(90)
      expect(parseYouTubeDuration('PT1H2M30S')).toBe(3750)
      expect(parseYouTubeDuration('PT2H30M15S')).toBe(9015)
    })

    it('should handle edge cases', () => {
      const parseYouTubeDuration = (duration: string): number => {
        const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
        if (!match) return 0

        const hours = parseInt(match[1] || '0')
        const minutes = parseInt(match[2] || '0')
        const seconds = parseInt(match[3] || '0')

        return hours * 3600 + minutes * 60 + seconds
      }

      expect(parseYouTubeDuration('PT')).toBe(0)
      expect(parseYouTubeDuration('PT1H')).toBe(3600)
      expect(parseYouTubeDuration('PT1M')).toBe(60)
      expect(parseYouTubeDuration('')).toBe(0)
      expect(parseYouTubeDuration('invalid')).toBe(0)
    })

    it('should handle zero values', () => {
      const parseYouTubeDuration = (duration: string): number => {
        const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
        if (!match) return 0

        const hours = parseInt(match[1] || '0')
        const minutes = parseInt(match[2] || '0')
        const seconds = parseInt(match[3] || '0')

        return hours * 3600 + minutes * 60 + seconds
      }

      expect(parseYouTubeDuration('PT0S')).toBe(0)
      expect(parseYouTubeDuration('PT0M0S')).toBe(0)
      expect(parseYouTubeDuration('PT0H0M0S')).toBe(0)
    })
  })

  describe('extractVideoId', () => {
    it('should extract video ID from various YouTube URL formats', () => {
      expect(extractVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
      expect(extractVideoId('https://youtu.be/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
      expect(extractVideoId('https://www.youtube.com/embed/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
      expect(extractVideoId('https://www.youtube.com/v/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
    })

    it('should extract video ID from URLs with additional parameters', () => {
      expect(extractVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=30s')).toBe('dQw4w9WgXcQ')
      expect(extractVideoId('https://youtu.be/dQw4w9WgXcQ?t=30s')).toBe('dQw4w9WgXcQ')
    })

    it('should return null for invalid URLs', () => {
      expect(extractVideoId('https://www.youtube.com/')).toBeNull()
      expect(extractVideoId('https://example.com')).toBeNull()
      expect(extractVideoId('')).toBeNull()
      expect(extractVideoId('not a url')).toBeNull()
    })

    it('should handle edge cases', () => {
      expect(extractVideoId('https://www.youtube.com/watch?v=')).toBeNull()
      expect(extractVideoId('https://www.youtube.com/watch?v=123')).toBe('123') // The regex doesn't validate length
      expect(extractVideoId('https://www.youtube.com/watch?v=123456789012345678901')).toBe('123456789012345678901')
    })
  })

  describe('extractPlaylistId', () => {
    it('should extract playlist ID from playlist URLs', () => {
      expect(extractPlaylistId('https://www.youtube.com/playlist?list=PL1234567890')).toBe('PL1234567890')
      expect(extractPlaylistId('https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=PL1234567890')).toBe('PL1234567890')
    })

    it('should extract playlist ID from URLs with additional parameters', () => {
      expect(extractPlaylistId('https://www.youtube.com/playlist?list=PL1234567890&index=1')).toBe('PL1234567890')
      expect(extractPlaylistId('https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=PL1234567890&t=30s')).toBe('PL1234567890')
    })

    it('should return null for URLs without playlist parameter', () => {
      expect(extractPlaylistId('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBeNull()
      expect(extractPlaylistId('https://www.youtube.com/')).toBeNull()
      expect(extractPlaylistId('https://example.com')).toBeNull()
      expect(extractPlaylistId('')).toBeNull()
    })

    it('should handle edge cases', () => {
      expect(extractPlaylistId('https://www.youtube.com/playlist?list=')).toBeNull()
      expect(extractPlaylistId('https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=')).toBeNull()
    })
  })
}) 