import { formatTime } from '../lib/utils'

describe('Basic Tests', () => {
  it('should format time correctly', () => {
    expect(formatTime(0)).toBe('0:00')
    expect(formatTime(30)).toBe('0:30')
    expect(formatTime(60)).toBe('1:00')
    expect(formatTime(90)).toBe('1:30')
    expect(formatTime(125)).toBe('2:05')
  })

  it('should format time with hours', () => {
    expect(formatTime(3600)).toBe('1:00:00')
    expect(formatTime(3661)).toBe('1:01:01')
    expect(formatTime(7325)).toBe('2:02:05')
  })

  it('should handle edge cases', () => {
    expect(formatTime(-1)).toBe('-1:-1')
    expect(formatTime(3599)).toBe('59:59')
  })
}) 