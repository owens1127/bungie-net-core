module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  transform: {
    '^.+\\.(ts|tsx)$': ['ts-jest', { tsconfig: './__test__/tsconfig.test.json' }]
  },
  testMatch: ['**/__test__/consumers/**/*.test.ts'],
  testTimeout: 180000
};
