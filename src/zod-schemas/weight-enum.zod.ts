/* istanbul ignore file */

import { WeightUnit } from '@chargetrip/types';
import z from 'zod';

export const WeightEnumZod = z
  .enum([
    //
    WeightUnit.KILOGRAM,
    WeightUnit.POUND,
  ])
  .default(WeightUnit.KILOGRAM);
