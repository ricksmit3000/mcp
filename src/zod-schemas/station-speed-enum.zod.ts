/* istanbul ignore file */

import { StationSpeedType } from '@chargetrip/types';
import z from 'zod';

export const StationSpeedEnumZod = z.enum([
  //
  StationSpeedType.SLOW,
  StationSpeedType.FAST,
  StationSpeedType.TURBO,
]);
