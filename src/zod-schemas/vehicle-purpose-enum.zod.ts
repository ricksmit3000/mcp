/* istanbul ignore file */

import { VehiclePurpose } from '@chargetrip/types';
import z from 'zod';

export const VehiclePurposeEnumZod = z.enum([
  //
  VehiclePurpose.CARGO,
  VehiclePurpose.PASSENGER,
  VehiclePurpose.UTILITY,
]);
