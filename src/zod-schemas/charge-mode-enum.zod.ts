/* istanbul ignore file */

import { ChargeMode } from '@chargetrip/types';
import z from 'zod';

export const ChargeModeEnumZod = z
  .enum([
    //
    ChargeMode.OPTIMIZE_TRAVEL_TIME,
    ChargeMode.ALWAYS_TO_MAX_CHARGE,
  ])
  .default(ChargeMode.OPTIMIZE_TRAVEL_TIME);
