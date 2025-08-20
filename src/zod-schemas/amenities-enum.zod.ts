/* istanbul ignore file */

import { AmenityType } from '@chargetrip/types';
import z from 'zod';

export const AmenitiesEnumZod = z.enum([
  AmenityType.BATHROOM,
  AmenityType.RESTAURANT,
  AmenityType.SHOPPING,
  AmenityType.PLAYGROUND,
  AmenityType.HOTEL,
  AmenityType.PHARMACY,
  AmenityType.PARK,
  AmenityType.COFFEE,
  AmenityType.MUSEUM,
  AmenityType.SUPERMARKET,
]);
