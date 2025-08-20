/* istanbul ignore file */

import { AuxiliaryConsumptionUnit } from '@chargetrip/types';
import z from 'zod';

export const AuxiliaryConsumptionEnumZod = z
  .enum([
    //
    AuxiliaryConsumptionUnit.KILOWATT_HOUR,
  ])
  .default(AuxiliaryConsumptionUnit.KILOWATT_HOUR);
