import { DistanceUnit, VehicleList } from '@chargetrip/types';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import z from 'zod';
import { vehicleListQuery } from '../../../constants';
import { FetchAndProcessUtil, MappingVehicleUtil } from '../../../utils';
import {
  ConnectProviderEnumZod,
  CountryCodeAlpha2EnumZod,
  PageZod,
  SizeZod,
  UnitSystemEnumZod,
  VehicleAvailabilityStatusEnumZod,
  VehicleDrivetrainTypeEnumZod,
  VehiclePurposeEnumZod,
  VehicleRegionEnumZod,
  VehicleTypeEnumZod,
} from '../../../zod-schemas';

export function registerVehicleList(server: McpServer): void {
  server.tool(
    'vehicle_list',
    'Retrieves a list of vehicles available in the Chargetrip API.',
    {
      country: CountryCodeAlpha2EnumZod.optional().describe(
        "Country code in ISO ISO_3166-1 alpha-2 format for getting vehicle specifications (e.g., 'DE', 'US').",
      ),
      search: z.string().optional().describe('Search term for vehicle names.'),
      page: PageZod,
      size: SizeZod,
      filter: z
        .object({
          availability: z
            .array(VehicleAvailabilityStatusEnumZod)
            .optional()
            .describe(
              'Filter by vehicle availability status (e.g. "available", "no_longer_available", "concept_vehicle", "concept_vehicle_preorderable", "concept_vehicle_release_date_tba", "concept_vehicle_release_date_tba_preorderable", "release_date_announced", "release_date_announced_preorderable", "uncertain").',
            ),
          drivetrain: z
            .array(VehicleDrivetrainTypeEnumZod)
            .optional()
            .describe(
              "Filter by drivetrain type (e.g., 'BEV' battery electric vehicle, 'PHEV' - plug-in hybrid electric vehicle, 'HEV' - hybrid electric vehicle, 'EREV' - extended range electric vehicle).",
            ),
          connect: z
            .object({
              providers: z
                .array(ConnectProviderEnumZod)
                .optional()
                .describe("Filter by connect providers (e.g., 'Enode')."),
            })
            .optional()
            .describe('Filter by connectivity'),
          region: z
            .array(VehicleRegionEnumZod)
            .optional()
            .describe(
              "Filter by region (e.g., 'AF' - Africa, 'AS' - Asia, 'EU' - Europe, 'NA' - North America, 'OC' - Oceania, 'SA' - South America).",
            ),
          purpose: z
            .array(VehiclePurposeEnumZod)
            .optional()
            .describe("Filter by vehicle purpose (e.g., 'passenger', 'cargo', 'utility')."),
          type: z
            .array(VehicleTypeEnumZod)
            .optional()
            .describe(
              "Filter by vehicle type (e.g., 'motorcycle', 'microcar', 'car', 'pickup', 'van', 'bus', 'truck', 'utility').",
            ),
        })
        .optional()
        .describe('Optional filter information.'),
      units: UnitSystemEnumZod.describe('Units for the vehicle list response.'),
    },
    async (input): Promise<CallToolResult> => {
      const units = {
          distanceUnit: input.units === 'imperial' ? DistanceUnit.MILE : DistanceUnit.KILOMETER,
        },
        variables = {
          size: input.size,
          page: input.page,
          search: input.search,
          country: input.country,
          filter: input.filter,
          distanceUnit: units.distanceUnit,
        };

      return FetchAndProcessUtil.getList<VehicleList>({
        query: vehicleListQuery,
        variables,
        mapFunction: vehicle =>
          MappingVehicleUtil.mapVehicleList({ vehicle, distanceUnit: units.distanceUnit }).join(
            '\n',
          ),
      });
    },
  );
}
