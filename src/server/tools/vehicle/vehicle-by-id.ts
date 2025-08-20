import {
  AccelerationUnit,
  DistanceUnit,
  MeasurementUnit,
  SpeedUnit,
  Vehicle,
  WeightUnit,
} from '@chargetrip/types';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import z from 'zod';
import { vehicleQuery } from '../../../constants';
import { FetchAndProcessUtil, MappingVehicleUtil } from '../../../utils';
import { CountryCodeAlpha2EnumZod, UnitSystemEnumZod } from '../../../zod-schemas';

export function registerVehicleById(server: McpServer): void {
  server.tool(
    'vehicle_by_id',
    'Retrieves full details of a vehicle by its ID from the Chargetrip API.',
    {
      id: z
        .string()
        .describe(
          'The ID of the vehicle to retrieve. This is a required field. You can find the ID by using the `vehicle_list` tool.',
        ),
      country: CountryCodeAlpha2EnumZod.optional().describe(
        "Country code in ISO ISO_3166-1 alpha-2 format for getting vehicle specifications (e.g., 'DE', 'US').",
      ),
      units: UnitSystemEnumZod.describe('Units for the vehicle response.'),
    },
    async (input): Promise<CallToolResult> => {
      const units = {
          distanceUnit: input.units === 'imperial' ? DistanceUnit.MILE : DistanceUnit.KILOMETER,
          measurementUnit:
            input.units === 'imperial' ? MeasurementUnit.INCH : MeasurementUnit.MILLIMETER,
          weightUnit: input.units === 'imperial' ? WeightUnit.POUND : WeightUnit.KILOGRAM,
          accelerationUnit:
            input.units === 'imperial'
              ? AccelerationUnit.SECONDS_TO_60_MILES_PER_HOUR
              : AccelerationUnit.SECONDS_TO_100_KILOMETERS_PER_HOUR,
          speedUnit:
            input.units === 'imperial' ? SpeedUnit.MILES_PER_HOUR : SpeedUnit.KILOMETERS_PER_HOUR,
        },
        variables = {
          id: input.id,
          country: input.country,
          distanceUnit: units.distanceUnit,
          measurementUnit: units.measurementUnit,
          weightUnit: units.weightUnit,
          accelerationUnit: units.accelerationUnit,
          speedUnit: units.speedUnit,
        };

      return FetchAndProcessUtil.getItem<Vehicle>({
        itemName: 'vehicle',
        query: vehicleQuery,
        variables,
        mapFunction: vehicle => MappingVehicleUtil.mapVehicle({ vehicle, ...units }).join('\n'),
      });
    },
  );
}
