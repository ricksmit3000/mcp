const fs = require('fs');
const swcConfig = JSON.parse(fs.readFileSync(`${__dirname}/.swcrc`, 'utf-8'));

module.exports = {
  verbose: false,
  watchman: false,
  detectLeaks: false,
  resetMocks: true,
  restoreMocks: true,
  transform: {
    '^.+\\.(t|j)s?$': [
      '@swc/jest',
      {
        ...swcConfig,
        module: {
          ...swcConfig.module,
          noInterop: false,
        },
      },
    ],
  },
  moduleFileExtensions: ['ts', 'js', 'json'],
  moduleNameMapper: {
    'graceful-fs': '<rootDir>/test/jest/fs.js',
    'fs/promises': '<rootDir>/test/jest/fs.js',
  },
  testEnvironment: 'node',
  setupFilesAfterEnv: ['jest-extended/all', './test/jest/matchers.ts'],
  testSequencer: './test/jest/sequencer.js',

  testTimeout: 20000,
  testMatch: [
    '**/+(*.)spec.ts',
    '!**/+(*.)e2e(*.)spec.ts', // remove e2e tests from unit test
  ],
  collectCoverage: true,
  collectCoverageFrom: [
    'src/**/*.ts', //
    '!**/__e2e__/**/*.ts',
    '!**/__tests__/**/*.ts',
    '!**/constants/**/*.ts',
    '!**/interfaces/**/*.ts',
    '!**/zod-schemas/**/*.ts',
    '!**/index.ts',
  ],
  coverageReporters: ['html', 'text-summary'],
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 100,
      functions: 100,
      lines: 100,
    },
  },
  reporters: ['default'],
};
