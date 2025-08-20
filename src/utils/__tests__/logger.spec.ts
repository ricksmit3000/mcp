import { Logger } from 'winston';
import { AppLogger } from '../logger';

describe('AppLogger', () => {
  describe('getInstance', () => {
    it('should return the singleton instance of the logger', () => {
      const loggerInstance = AppLogger.getInstance();

      expect(loggerInstance).toBeInstanceOf(Logger);
      expect(loggerInstance).toBe(AppLogger['instance']);
    });
  });
});
