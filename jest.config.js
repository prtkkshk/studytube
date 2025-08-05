const nextJest = require('next/jest')

const createJestConfig = nextJest({
  dir: './',
})

const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testEnvironment: 'jsdom',
  testPathIgnorePatterns: ['<rootDir>/.next/', '<rootDir>/node_modules/'],
  collectCoverageFrom: [
    'app/**/*.{js,jsx,ts,tsx}',
    'components/**/*.{js,jsx,ts,tsx}',
    'lib/**/*.{js,jsx,ts,tsx}',
    '!**/*.d.ts',
    '!**/node_modules/**',
    '!**/.next/**',
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
  testMatch: [
    '<rootDir>/__tests__/**/*.{js,jsx,ts,tsx}',
    '<rootDir>/**/*.{test,spec}.{js,jsx,ts,tsx}',
  ],
  transformIgnorePatterns: [
    'node_modules/(?!(isows|@supabase|@supabase/realtime-js|@supabase/supabase-js|@supabase/auth-helpers-nextjs|@supabase/auth-ui-react|@supabase/auth-ui-shared|@supabase/storage-js|@supabase/functions-js|@supabase/postgrest-js|@supabase/gotrue-js|@supabase/realtime-js|@supabase/ssr|@supabase/auth-ui-shared|@supabase/auth-ui-react|@supabase/auth-helpers-nextjs|@supabase/auth-helpers-react|@supabase/auth-helpers-shared|@supabase/auth-helpers-common|@supabase/auth-helpers-core|@supabase/auth-helpers-nextjs|@supabase/auth-helpers-react|@supabase/auth-helpers-shared|@supabase/auth-helpers-common|@supabase/auth-helpers-core)/)',
  ],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
    '^next-themes$': '<rootDir>/__tests__/setup/mock-next-themes.js',
    '^@supabase/supabase-js$': '<rootDir>/__tests__/setup/mock-supabase.js',
    '^@supabase/auth-helpers-nextjs$': '<rootDir>/__tests__/setup/mock-supabase.js',
    '^@supabase/auth-ui-react$': '<rootDir>/__tests__/setup/mock-supabase.js',
    '^@supabase/auth-ui-shared$': '<rootDir>/__tests__/setup/mock-supabase.js',
    '^@supabase/realtime-js$': '<rootDir>/__tests__/setup/mock-supabase.js',
    '^@supabase/storage-js$': '<rootDir>/__tests__/setup/mock-supabase.js',
    '^@supabase/functions-js$': '<rootDir>/__tests__/setup/mock-supabase.js',
    '^@supabase/postgrest-js$': '<rootDir>/__tests__/setup/mock-supabase.js',
    '^@supabase/gotrue-js$': '<rootDir>/__tests__/setup/mock-supabase.js',
    '^@supabase/ssr$': '<rootDir>/__tests__/setup/mock-supabase.js',
    '^isows$': '<rootDir>/__tests__/setup/mock-supabase.js',
  },
  testTimeout: 30000,
}

module.exports = createJestConfig(customJestConfig) 