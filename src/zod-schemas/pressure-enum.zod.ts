/* istanbul ignore file */

import { PressureUnit } from '@chargetrip/types';
import z from 'zod';

export const PressureEnumZod = z
  .enum([
    //
    PressureUnit.BAR,
    PressureUnit.POUNDS_PER_SQUARE_INCH,
  ])
  .default(PressureUnit.BAR);
