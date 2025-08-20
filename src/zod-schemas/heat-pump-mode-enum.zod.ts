/* istanbul ignore file */

import { HeatPumpMode } from '@chargetrip/types';
import z from 'zod';

export const HeatPumpModeEnumZod = z
  .enum([
    //
    HeatPumpMode.DEFAULT,
    HeatPumpMode.INSTALLED,
    HeatPumpMode.NONE,
  ])
  .default(HeatPumpMode.DEFAULT);
