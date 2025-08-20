/* istanbul ignore file */

import z from 'zod';

export const FeatureEnumZod = z.enum(['Feature']).default('Feature');
