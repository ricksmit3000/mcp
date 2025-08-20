/* istanbul ignore file */

import z from 'zod';

export const CoordinatesZod = z.array(z.number()).length(2);
