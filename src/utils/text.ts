export class TextUtil {
  /**
   * @description Replaces underscores with spaces in a given text.
   *
   * @param {string} text - The input text where underscores will be replaced.
   * @returns {string} - The modified text with underscores replaced by spaces.
   */
  static replaceUnderscoreWithSpace(text: string): string {
    return typeof text === 'string' ? text.replace(/_/g, ' ') : text;
  }
}
