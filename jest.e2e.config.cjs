/* eslint-disable @typescript-eslint/no-var-requires */

const jestConfig = require('./jest.config.cjs');

module.exports = {
  ...jestConfig,

  reporters: ['default'],
  testTimeout: 20000,
  testMatch: ['**/+(*.)e2e(*.)spec.ts'],
  collectCoverage: false,
};
