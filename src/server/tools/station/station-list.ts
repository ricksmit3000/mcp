import { Station } from '@chargetrip/types';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import z from 'zod';
import { stationListQuery } from '../../../constants';
import { FetchAndProcessUtil, MappingStationUtil } from '../../../utils';
import {
  AmenitiesEnumZod,
  ConnectorTypeEnumZod,
  PageZod,
  SizeZod,
  StationSpeedEnumZod,
} from '../../../zod-schemas';

export function registerStationList(server: McpServer): void {
  server.tool(
    'station_list',
    'Retrieves a list of charging station available in the Chargetrip API.',
    {
      search: z.string().optional().describe('Search term for charging station names.'),
      page: PageZod,
      size: SizeZod,
      filter: z
        .object({
          powers: z
            .array(z.number().min(0))
            .optional()
            .describe(
              'Filter by power levels (e.g., [50, 150] will select all charging stations with power levels of 50 kW or 150 kW).',
            ),
          amenities: z
            .array(AmenitiesEnumZod)
            .optional()
            .describe(
              'Filter by amenities (e.g., ["park", "coffee"] will select all charging stations with park and coffees).',
            ),
          power_groups: z
            .array(StationSpeedEnumZod)
            .optional()
            .describe(
              'Filter by power groups (e.g., ["SLOW", "FAST"] will select all charging stations with SLOW (below 43 kW) and FAST (above 43 kW and below 150 kW) power groups).',
            ),
          connectors: z
            .array(ConnectorTypeEnumZod)
            .optional()
            .describe(
              'Filter by connector standards (e.g., ["IEC_62196_T2_COMBO", "CHADEMO"] will select all charging stations with IEC_62196_T2_COMBO (CCS2) and IEC_62196_T2_COMBO connectors).',
            ),
          available_only: z
            .boolean()
            .optional()
            .describe(
              'Filter by availability (e.g., true will select only available charging stations).',
            ),
          preferred_operator: z
            .boolean()
            .optional()
            .describe(
              'Filter by preferred operator (e.g., true will select only charging stations with preferred operator).',
            ),
        })
        .optional()
        .describe('Optional filter information.'),
    },
    async (input): Promise<CallToolResult> => {
      const variables = {
        size: input.size,
        page: input.page,
        search: input.search,
        filter: input.filter,
      };

      return FetchAndProcessUtil.getList<Station>({
        query: stationListQuery,
        variables,
        mapFunction: station => MappingStationUtil.mapStationList({ station }).join('\n'),
      });
    },
  );
}
