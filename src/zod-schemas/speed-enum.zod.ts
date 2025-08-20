/* istanbul ignore file */

import { SpeedUnit } from '@chargetrip/types';
import z from 'zod';

export const SpeedEnumZod = z
  .enum([
    //
    SpeedUnit.KILOMETERS_PER_HOUR,
    SpeedUnit.MILES_PER_HOUR,
  ])
  .default(SpeedUnit.KILOMETERS_PER_HOUR);
