/* istanbul ignore file */

import { VehicleAvailabilityStatus } from '@chargetrip/types';
import z from 'zod';

export const VehicleAvailabilityStatusEnumZod = z.enum([
  VehicleAvailabilityStatus.AVAILABLE,
  VehicleAvailabilityStatus.CONCEPT_VEHICLE,
  VehicleAvailabilityStatus.CONCEPT_VEHICLE_PREORDERABLE,
  VehicleAvailabilityStatus.CONCEPT_VEHICLE_RELEASE_DATE_TBA,
  VehicleAvailabilityStatus.CONCEPT_VEHICLE_RELEASE_DATE_TBA_PREORDERABLE,
  VehicleAvailabilityStatus.NO_LONGER_AVAILABLE,
  VehicleAvailabilityStatus.RELEASE_DATE_ANNOUNCED,
  VehicleAvailabilityStatus.RELEASE_DATE_ANNOUNCED_PREORDERABLE,
  VehicleAvailabilityStatus.UNCERTAIN,
]);
