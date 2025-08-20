/* istanbul ignore file */

import { RouteSeason } from '@chargetrip/types';
import z from 'zod';

export const RouteSeasonEnumZod = z
  .enum([
    //
    RouteSeason.CURRENT,
    RouteSeason.SUMMER,
    RouteSeason.WINTER,
  ])
  .default(RouteSeason.CURRENT);
