/* istanbul ignore file */

import { VehicleRegion } from '@chargetrip/types';
import z from 'zod';

export const VehicleRegionEnumZod = z.enum([
  VehicleRegion.AF,
  VehicleRegion.AS,
  VehicleRegion.EU,
  VehicleRegion.NA,
  VehicleRegion.OC,
  VehicleRegion.SA,
]);
