// Mock next-themes
const mockThemeProvider = ({ children }) => children
const mockUseTheme = () => ({
  theme: 'light',
  setTheme: jest.fn(),
  systemTheme: 'light',
})

module.exports = {
  ThemeProvider: mockThemeProvider,
  useTheme: mockUseTheme,
}

// Add a simple test to satisfy Jest
describe('Next Themes Mock', () => {
  it('should export mock theme functions', () => {
    expect(mockThemeProvider).toBeDefined()
    expect(mockUseTheme).toBeDefined()
  })
}) 