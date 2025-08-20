/* istanbul ignore file */

import z from 'zod';

export const UnitSystemEnumZod = z
  .enum([
    //
    'metric',
    'imperial',
  ])
  .default('metric')
  .optional();
