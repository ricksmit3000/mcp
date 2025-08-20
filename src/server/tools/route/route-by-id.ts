import {
  DistanceUnit,
  RouteResponse,
  StateOfChargeUnit,
  TemperatureUnit,
  WeightUnit,
} from '@chargetrip/types';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import z from 'zod';
import { routeByIdQuery } from '../../../constants';
import { FetchAndProcessUtil, MappingRouteUtil } from '../../../utils';
import { UnitSystemEnumZod } from '../../../zod-schemas';

export function registerRouteById(server: McpServer): void {
  server.tool(
    'route_by_id',
    'Retrieves a route by the ID from the Chargetrip API.',
    {
      id: z
        .string()
        .describe(
          'The unique identifier (route ID) of the route which you want to retrieve. This is required. In order to get the route ID, use the `create_route` tool.',
        ),
      units: UnitSystemEnumZod.describe(
        'Units for the route response. This is optional, default is "metric".',
      ),
    },
    async (input): Promise<CallToolResult> => {
      const units = {
          distanceUnit: input.units === 'imperial' ? DistanceUnit.MILE : DistanceUnit.KILOMETER,
          temperatureUnit:
            input.units === 'imperial' ? TemperatureUnit.FAHRENHEIT : TemperatureUnit.CELSIUS,
          weightUnit: input.units === 'imperial' ? WeightUnit.POUND : WeightUnit.KILOGRAM,
          stateOfChargeUnit:
            input.units === 'imperial' ? StateOfChargeUnit.MILE : StateOfChargeUnit.KILOMETER,
        },
        variables = {
          id: input.id,
          distanceUnit: units.distanceUnit,
          temperatureUnit: units.temperatureUnit,
          weightUnit: units.weightUnit,
          stateOfChargeUnit: units.stateOfChargeUnit,
        };

      return FetchAndProcessUtil.getItem<RouteResponse>({
        itemName: 'route',
        query: routeByIdQuery,
        variables,
        mapFunction: route => MappingRouteUtil.mapRoute({ route, ...units }).join('\n'),
      });
    },
  );
}
