import { DistanceUnit, Station, WeightUnit } from '@chargetrip/types';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import z from 'zod';
import { stationQuery } from '../../../constants';
import { FetchAndProcessUtil, MappingStationUtil } from '../../../utils';
import { UnitSystemEnumZod } from '../../../zod-schemas';

export function registerStationById(server: McpServer): void {
  server.tool(
    'station_by_id',
    'Retrieves full details of a charging station by its ID or by one of the EVSEs ID from the Chargetrip API.',
    {
      id: z
        .string()
        .optional()
        .describe(
          'The ID of the charging station to retrieve. This is a required field if the `evse_id` is not provided. You can find the ID by using the `station_list` tool or the `station_around` tool.',
        ),
      evse_id: z
        .string()
        .optional()
        .describe(
          'The EVSE ID of one of the EVSEs from the charging station to retrieve. This is a required field if the `id` is not provided.',
        ),
      units: UnitSystemEnumZod.describe('Units for the charging station response.'),
    },
    async (input): Promise<CallToolResult> => {
      const units = {
          distanceUnit: input.units === 'imperial' ? DistanceUnit.MILE : DistanceUnit.KILOMETER,
          weightUnit: input.units === 'imperial' ? WeightUnit.POUND : WeightUnit.KILOGRAM,
        },
        variables = {
          id: input.id,
          evse_id: input.evse_id,
          distanceUnit: units.distanceUnit,
          weightUnit: units.weightUnit,
        };

      return FetchAndProcessUtil.getItem<Station>({
        itemName: 'station',
        query: stationQuery,
        variables,
        mapFunction: station => MappingStationUtil.mapStation({ station, units }).join('\n'),
      });
    },
  );
}
