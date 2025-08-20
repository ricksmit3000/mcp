/* istanbul ignore file */

import { StateOfChargeUnit } from '@chargetrip/types';
import z from 'zod';

export const StateOfChargeEnumZod = z
  .enum([
    //
    StateOfChargeUnit.KILOMETER,
    StateOfChargeUnit.MILE,
    StateOfChargeUnit.PERCENTAGE,
    StateOfChargeUnit.KILOWATT_HOUR,
  ])
  .default(StateOfChargeUnit.PERCENTAGE);
