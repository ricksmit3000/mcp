import { TextUtil } from '../text';

describe('TextUtil', () => {
  describe('replaceUnderscoreWithSpace', () => {
    it('should replace underscores with spaces in a given text', () => {
      const input = 'Hello_world_this_is_a_test';
      const expectedOutput = 'Hello world this is a test';
      const result = TextUtil.replaceUnderscoreWithSpace(input);
      expect(result).toBe(expectedOutput);
    });

    it('should return the same text if there are no underscores', () => {
      const input = 'Hello world this is a test';
      const result = TextUtil.replaceUnderscoreWithSpace(input);
      expect(result).toBe(input);
    });

    it('should handle an empty string', () => {
      const input = '';
      const result = TextUtil.replaceUnderscoreWithSpace(input);
      expect(result).toBe('');
    });

    it('should handle a single underscore', () => {
      const input = '_';
      const expectedOutput = ' ';
      const result = TextUtil.replaceUnderscoreWithSpace(input);
      expect(result).toBe(expectedOutput);
    });

    it('should handle multiple consecutive underscores', () => {
      const input = 'Hello___world';
      const expectedOutput = 'Hello   world';
      const result = TextUtil.replaceUnderscoreWithSpace(input);
      expect(result).toBe(expectedOutput);
    });

    it('should handle underscores at the beginning and end', () => {
      const input = '_start_and_end_';
      const expectedOutput = ' start and end ';
      const result = TextUtil.replaceUnderscoreWithSpace(input);
      expect(result).toBe(expectedOutput);
    });

    it('should handle strings with only underscores', () => {
      const input = '____';
      const expectedOutput = '    ';
      const result = TextUtil.replaceUnderscoreWithSpace(input);
      expect(result).toBe(expectedOutput);
    });

    it('should return non-string input unchanged', () => {
      const input = null as any;
      const result = TextUtil.replaceUnderscoreWithSpace(input);
      expect(result).toBe(null);
    });

    it('should return undefined input unchanged', () => {
      const input = undefined as any;
      const result = TextUtil.replaceUnderscoreWithSpace(input);
      expect(result).toBe(undefined);
    });

    it('should return number input unchanged', () => {
      const input = 123 as any;
      const result = TextUtil.replaceUnderscoreWithSpace(input);
      expect(result).toBe(123);
    });
  });
});
