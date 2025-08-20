/* istanbul ignore file */

import { DistanceUnit } from '@chargetrip/types';
import z from 'zod';

export const DistanceEnumZod = z
  .enum([
    //
    DistanceUnit.KILOMETER,
    DistanceUnit.MILE,
    DistanceUnit.METER,
    DistanceUnit.FOOT,
  ])
  .default(DistanceUnit.METER);
