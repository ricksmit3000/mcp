/* istanbul ignore file */

import { ChargeSpeedUnit } from '@chargetrip/types';
import z from 'zod';

export const ChargeSpeedEnumZod = z
  .enum([
    //
    ChargeSpeedUnit.KILOWATT_HOUR,
    ChargeSpeedUnit.KILOMETERS_PER_HOUR,
    ChargeSpeedUnit.MILES_PER_HOUR,
  ])
  .default(ChargeSpeedUnit.KILOWATT_HOUR);
