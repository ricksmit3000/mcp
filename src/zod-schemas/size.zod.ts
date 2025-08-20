/* istanbul ignore file */

import z from 'zod';

export const SizeZod = z
  .number()
  .int()
  .min(1)
  .max(100)
  .default(10)
  .optional()
  .describe('Number of items per page for pagination');
