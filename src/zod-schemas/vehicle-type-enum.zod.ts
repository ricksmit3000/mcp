/* istanbul ignore file */

import { VehicleType } from '@chargetrip/types';
import z from 'zod';

export const VehicleTypeEnumZod = z.enum([
  VehicleType.BUS,
  VehicleType.CAR,
  VehicleType.MICROCAR,
  VehicleType.MOTORCYCLE,
  VehicleType.PICKUP,
  VehicleType.TRUCK,
  VehicleType.UTILITY,
  VehicleType.VAN,
]);
