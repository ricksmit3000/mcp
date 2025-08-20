/* istanbul ignore file */

import { TemperatureUnit } from '@chargetrip/types';
import z from 'zod';

export const TemperatureEnumZod = z
  .enum([
    //
    TemperatureUnit.CELSIUS,
    TemperatureUnit.FAHRENHEIT,
  ])
  .default(TemperatureUnit.CELSIUS);
