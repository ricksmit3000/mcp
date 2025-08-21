import { EmissionUnit } from '@chargetrip/types';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import z from 'zod';
import { emissionsQuery } from '../../../constants';
import { EmissionsByIdResponse } from '../../../interfaces';
import { FetchAndProcessUtil, MappingEmissionsUtil } from '../../../utils';
import { UnitSystemEnumZod } from '../../../zod-schemas';

/**
 * @description Registers the emissions by ID tool on the MCP server.
 *
 * @param {McpServer} server The MCP server instance to register the tool on.
 */
export function registerEmissionsById(server: McpServer): void {
  server.tool(
    'emission_by_route_id',
    'Retrieves the emissions (carbon footprint or CO2) for a route by the route ID and the route details ID from the Chargetrip API.',
    {
      routeId: z
        .string()
        .describe(
          'The unique identifier (route ID) of the route which you want to retrieve the emissions for',
        ),
      routeDetailsId: z
        .string()
        .describe(
          'The unique identifier (route details ID) of the details which you want to retrieve the emissions for',
        ),
      units: UnitSystemEnumZod.describe('Units for the emissions response'),
    },
    async (input): Promise<CallToolResult> => {
      const units = {
          emissionUnit: input.units === 'imperial' ? EmissionUnit.OUNCE : EmissionUnit.GRAM,
        },
        variables = {
          routeId: input.routeId,
          routeDetailsId: input.routeDetailsId,
          emissionUnit: units.emissionUnit,
        };

      return FetchAndProcessUtil.getItem<EmissionsByIdResponse>({
        itemName: 'emissions',
        query: emissionsQuery,
        variables,
        operationType: 'query',
        mapFunction: emissions =>
          MappingEmissionsUtil.mapEmissions({
            routeId: input.routeId,
            routeDetailsId: input.routeDetailsId,
            emissions,
            emissionUnit: units.emissionUnit,
          }).join('\n'),
      });
    },
  );
}
