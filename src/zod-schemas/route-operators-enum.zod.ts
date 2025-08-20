/* istanbul ignore file */

import { RouteOperatorsType } from '@chargetrip/types';
import z from 'zod';

export const RouteOperatorsEnumZod = z
  .enum([
    //
    RouteOperatorsType.NONE,
    RouteOperatorsType.PREFERRED,
    RouteOperatorsType.REQUIRED,
  ])
  .default(RouteOperatorsType.NONE);
