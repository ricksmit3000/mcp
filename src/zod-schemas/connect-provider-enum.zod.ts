/* istanbul ignore file */

import { CarConnectivityProvider } from '@chargetrip/types';
import z from 'zod';

export const ConnectProviderEnumZod = z.enum([
  //
  CarConnectivityProvider.ENODE,
]);
