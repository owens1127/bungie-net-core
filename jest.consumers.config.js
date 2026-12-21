module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  transform: {
    '^.+\\.(ts|tsx)$': ['ts-jest', { tsconfig: './__test__/tsconfig.test.json' }]
  },
  testMatch: ['**/__test__/consumers/**/*.test.ts'],
  globalSetup: '<rootDir>/__test__/consumers/global-setup.ts',
  globalTeardown: '<rootDir>/__test__/consumers/global-teardown.ts',
  testTimeout: 300000
};
