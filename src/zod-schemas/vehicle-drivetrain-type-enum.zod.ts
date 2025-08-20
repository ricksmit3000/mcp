/* istanbul ignore file */

import { VehicleDrivetrainType } from '@chargetrip/types';
import z from 'zod';

export const VehicleDrivetrainTypeEnumZod = z.enum([
  //
  VehicleDrivetrainType.BEV,
  VehicleDrivetrainType.PHEV,
  VehicleDrivetrainType.HEV,
  VehicleDrivetrainType.EREV,
]);
