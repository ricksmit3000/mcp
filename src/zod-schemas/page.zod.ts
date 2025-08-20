/* istanbul ignore file */

import z from 'zod';

export const PageZod = z.number().int().min(0).optional().describe('Page number for pagination');
