/* istanbul ignore file */

import z from 'zod';

export const PointEnumZod = z.enum(['Point']).default('Point');
