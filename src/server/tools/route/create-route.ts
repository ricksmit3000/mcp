import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import z from 'zod';
import { createRouteMutationQuery } from '../../../constants';
import { FetchAndProcessUtil } from '../../../utils';
import {
  AuxiliaryConsumptionEnumZod,
  ChargeModeEnumZod,
  ChargeSpeedEnumZod,
  ConnectorTypeEnumZod,
  CoordinatesZod,
  CountryCodeAlpha2EnumZod,
  DistanceEnumZod,
  FeatureEnumZod,
  HeatPumpModeEnumZod,
  PointEnumZod,
  PressureEnumZod,
  RouteAvoidEnumZod,
  RouteOperatorsEnumZod,
  RouteSeasonEnumZod,
  SpeedEnumZod,
  StateOfChargeEnumZod,
  TemperatureEnumZod,
  WeightEnumZod,
} from '../../../zod-schemas';

export function registerCreateRoute(server: McpServer): void {
  server.tool(
    'create_route',
    [
      'Calculates a route based on the provided vehicle and route parameters.',
      'In order to use this tool, you need to provide at least the vehicle ID, origin and destination.',
      'Use the `vehicle_list` tool to search for the vehicle ID.',
      'In case you need to use operators, search them by using `operator_list` tool.',
    ].join(' '),
    {
      vehicle: z
        .object({
          id: z
            .string()
            .describe(
              'The unique identifier (vehicle ID) of the vehicle to be used for the route calculation. This is required.',
            ),
          battery: z
            .object({
              capacity: z
                .object({
                  value: z
                    .number()
                    .describe(
                      'The total battery capacity of the vehicle in the unit specified by the `type` field.',
                    ),
                  type: StateOfChargeEnumZod.describe(
                    'The type of the battery capacity value, e.g., "kilowatt_hour" for kWh, "percentage" for % of total capacity, "kilometer" for km, "mile" for miles.',
                  ),
                })
                .optional()
                .describe('The total battery capacity of the vehicle in different units.'),
              state_of_charge: z
                .object({
                  value: z
                    .number()
                    .describe(
                      'The current state of charge of the battery of the vehicle in the unit specified by the `type` field.',
                    ),
                  type: StateOfChargeEnumZod.describe(
                    'The type of the state of charge of the battery value, e.g., "kilowatt_hour" for kWh, "percentage" for % of total capacity, "kilometer" for km, "mile" for miles.',
                  ),
                })
                .optional()
                .describe(
                  'The current state of charge of the battery of the vehicle in different units.',
                ),
              final_state_of_charge: z
                .object({
                  value: z
                    .number()
                    .describe(
                      'The desired state of charge of the battery of the vehicle at the end of the route in the unit specified by the `type` field.',
                    ),
                  type: StateOfChargeEnumZod.describe(
                    'The type of the desired state of charge of the battery value at the end of the route, e.g., "kilowatt_hour" for kWh, "percentage" for % of total capacity, "kilometer" for km, "mile" for miles.',
                  ),
                })
                .optional()
                .describe(
                  'The desired state of charge of the battery of the vehicle at the end of the route in different units.',
                ),
            })
            .optional()
            .describe(
              "Information about the vehicle's battery, such as capacity and state of charge. If not specified, we inherit the battery information from the vehicle database.",
            ),
          charging: z
            .object({
              mode: ChargeModeEnumZod.optional().describe(
                'The mode used for picking the charging strategy (e.g., "OPTIMIZE_TRAVEL_TIME" for optimizing travel time, "ALWAYS_TO_MAX_CHARGE" for always charging the battery to maximum of 80%).',
              ),
              minimum_power: z
                .number()
                .min(43)
                .default(43)
                .optional()
                .describe(
                  'The minimum power in kWh of the charging station to be used for the route calculation. If not specified, the default value is 43 kWh.',
                ),
              risk_margin: z
                .number()
                .int()
                .min(0)
                .max(60)
                .default(10)
                .optional()
                .describe(
                  'The state of charge, in percentage, with which the vehicle should arrive at the destination and each charging station. If not specified, the default value is 10%.',
                ),
              connectors: z
                .array(
                  z.object({
                    standard: ConnectorTypeEnumZod.describe(
                      'The standard of the connector used for the route calculation.',
                    ),
                    maximum_charge_speed: z
                      .object({
                        value: z
                          .number()
                          .min(0)
                          .describe(
                            'The maximum charge speed of the connector in the unit specified by the `type` field.',
                          ),
                        type: ChargeSpeedEnumZod.describe(
                          'The type of the maximum charge speed of the connector, e.g., "kilowatt_hour" for kWh, "kilometers_per_hour" for km/h, "miles_per_hour" for miles/h.',
                        ),
                      })
                      .describe('The maximum charge speed of the connector in different units.'),
                  }),
                )
                .optional()
                .describe(
                  'The list of connectors supported by the vehicle for the route calculation. If not specified, we inherit the connectors from the vehicle database.',
                ),
              adapters: z
                .array(
                  z.object({
                    standard: ConnectorTypeEnumZod.describe(
                      'The standard of the adapter used for the route calculation.',
                    ),
                    maximum_charge_speed: z
                      .object({
                        value: z
                          .number()
                          .min(0)
                          .describe(
                            'The maximum charge speed of the adapter in the unit specified by the `type` field.',
                          ),
                        type: ChargeSpeedEnumZod.describe(
                          'The type of the maximum charge speed of the adapter, e.g., "kilowatt_hour" for kWh, "kilometers_per_hour" for km/h, "miles_per_hour" for miles/h.',
                        ),
                      })
                      .describe('The maximum charge speed of the adapter in different units.'),
                  }),
                )
                .optional()
                .describe(
                  'The list of adapters supported by the vehicle for the route calculation. If not specified, we inherit the adapters from the vehicle database.',
                ),
            })
            .optional()
            .describe("Information about the vehicle's charging capabilities."),
          tire_pressure: z
            .object({
              value: z
                .number()
                .min(0)
                .describe(
                  'The tire pressure of the vehicle in the unit specified by the `type` field.',
                ),
              type: PressureEnumZod.describe(
                'The type of the tire pressure value, e.g., "bar" for bar, "pounds_per_square_inch" for psi.',
              ),
            })
            .optional()
            .describe("Information about the vehicle's tire pressure, if available."),
          auxiliary_consumption: z
            .object({
              value: z
                .number()
                .min(0)
                .describe(
                  'The auxiliary consumption of the vehicle in the unit specified by the `type` field.',
                ),
              type: AuxiliaryConsumptionEnumZod.describe(
                'The type of the auxiliary consumption value, e.g., "kilowatt_hour" for kWh.',
              ),
            })
            .optional()
            .describe("Information about the vehicle's auxiliary consumption, if available."),
          climate: z
            .boolean()
            .optional()
            .describe('Whether the vehicle has climate control enabled for the route calculation.'),
          heat_pump: HeatPumpModeEnumZod.optional().describe(
            'The type of heat pump installed in the vehicle, if any.',
          ),
          cabin: z
            .object({
              is_preconditioned: z
                .boolean()
                .optional()
                .describe(
                  'Whether the vehicle cabin temperature was preconditioned at the beginning of the route.',
                ),
              desired_temperature: z
                .object({
                  value: z
                    .number()
                    .min(10)
                    .max(40)
                    .describe(
                      'The desired cabin temperature for the route in the unit specified by the `type` field.',
                    ),
                  type: TemperatureEnumZod.describe(
                    'The type of the desired cabin temperature value, e.g., "Celsius" for °C, "Fahrenheit" for °F.',
                  ),
                })
                .optional()
                .describe('Desired cabin temperature for the route, if available.'),
            })
            .optional()
            .describe("Information about the vehicle's cabin, if available."),
        })
        .describe('Information about the vehicle to be used for calculating the route.'),
      origin: z
        .object({
          type: FeatureEnumZod.describe(
            'The type of the origin location, always "Feature" for GeoJson.',
          ),
          geometry: z
            .object({
              type: PointEnumZod.describe(
                'The type of the geometry, always "Point" for origin location.',
              ),
              coordinates: CoordinatesZod.describe(
                'A GeoJson Point object representing the origin of the route, with [longitude, latitude] coordinates.',
              ),
            })
            .describe('A GeoJson Point object representing the origin of the route.'),
          properties: z
            .object({
              location: z
                .object({
                  name: z
                    .string()
                    .optional()
                    .describe('Name of the origin location, if available.'),
                })
                .optional()
                .describe(
                  'Additional properties of the GeoJson Point object, such as name of the address.',
                ),
              vehicle: z
                .object({
                  occupants: z
                    .number()
                    .int()
                    .min(1)
                    .max(8)
                    .default(1)
                    .optional()
                    .describe(
                      'Number of occupants in the vehicle for the route calculation. Cannot exceed vehicle number of seats.',
                    ),
                  total_occupant_weight: z
                    .object({
                      value: z
                        .number()
                        .min(0)
                        .describe(
                          'Total weight of all occupants in the vehicle in unit defined by `type` field.',
                        ),
                      type: WeightEnumZod.describe(
                        'Unit of the total weight of all occupants in the vehicle, e.g., "kilogram" for kg, "pound" for lbs.',
                      ),
                    })
                    .optional()
                    .describe('Total weight of all occupants in the vehicle, if available.'),
                  total_cargo_weight: z
                    .object({
                      value: z
                        .number()
                        .min(0)
                        .describe(
                          'Total weight of the entire cargo load in the vehicle in unit defined by `type` field.',
                        ),
                      type: WeightEnumZod.describe(
                        'Unit of the total weight of the entire cargo load in the vehicle, e.g., "kilogram" for kg, "pound" for lbs.',
                      ),
                    })
                    .optional()
                    .describe(
                      'Total weight of the entire cargo load in the vehicle, if available.',
                    ),
                })
                .optional()
                .describe('The vehicle information to be used for the route calculation.'),
            })
            .describe('Properties of the GeoJson Point object.'),
        })
        .describe(
          'A GeoJson Feature<Point> for the origin of the route. This is a required field.',
        ),
      destination: z
        .object({
          type: FeatureEnumZod.describe(
            'The type of the destination location, always "Feature" for GeoJson.',
          ),
          geometry: z
            .object({
              type: PointEnumZod.describe(
                'The type of the geometry, always "Point" for destination location.',
              ),
              coordinates: CoordinatesZod.describe(
                'A GeoJson Point object representing the destination of the route, with [longitude, latitude] coordinates.',
              ),
            })
            .describe('A GeoJson Point object representing the destination of the route.'),
          properties: z
            .object({
              location: z
                .object({
                  name: z
                    .string()
                    .optional()
                    .describe('Name of the destination location, if available.'),
                })
                .optional()
                .describe(
                  'Additional properties of the GeoJson Point object, such as name of the address.',
                ),
              station: z
                .object({
                  station_id: z
                    .string()
                    .optional()
                    .describe('The unique identifier of the destination station, if available.'),
                  external_station_id: z
                    .string()
                    .optional()
                    .describe('The external identifier of the destination station, if available.'),
                })
                .optional()
                .describe('Information about the destination station, if available.'),
            })
            .describe('Properties of the GeoJson Point object.'),
        })
        .describe(
          'A GeoJson Feature<Point> for the destination of the route. This is a required field.',
        ),
      via: z
        .array(
          z.object({
            type: FeatureEnumZod.describe(
              'The type of the via location, always "Feature" for GeoJson.',
            ),
            geometry: z
              .object({
                type: PointEnumZod.describe(
                  'The type of the geometry, always "Point" for via location.',
                ),
                coordinates: CoordinatesZod.describe(
                  'A GeoJson Point object representing the via of the route, with [longitude, latitude] coordinates.',
                ),
              })
              .describe('A GeoJson Point object representing the via of the route.'),
            properties: z
              .object({
                location: z
                  .object({
                    name: z.string().optional().describe('Name of the via location, if available.'),
                    stop_duration: z
                      .number()
                      .int()
                      .optional()
                      .describe(
                        'The duration of the stop at the via location in seconds, if available.',
                      ),
                  })
                  .optional()
                  .describe(
                    'Additional properties of the GeoJson Point object, such as name of the address.',
                  ),
                vehicle: z
                  .object({
                    occupants: z
                      .number()
                      .int()
                      .min(1)
                      .max(8)
                      .default(1)
                      .optional()
                      .describe(
                        'Number of occupants in the vehicle for the route calculation. Cannot exceed vehicle number of seats.',
                      ),
                    total_occupant_weight: z
                      .object({
                        value: z
                          .number()
                          .min(0)
                          .describe(
                            'Total weight of all occupants in the vehicle in unit defined by `type` field.',
                          ),
                        type: WeightEnumZod.describe(
                          'Unit of the total weight of all occupants in the vehicle, e.g., "kilogram" for kg, "pound" for lbs.',
                        ),
                      })
                      .optional()
                      .describe('Total weight of all occupants in the vehicle, if available.'),
                    total_cargo_weight: z
                      .object({
                        value: z
                          .number()
                          .min(0)
                          .describe(
                            'Total weight of the entire cargo load in the vehicle in unit defined by `type` field.',
                          ),
                        type: WeightEnumZod.describe(
                          'Unit of the total weight of the entire cargo load in the vehicle, e.g., "kilogram" for kg, "pound" for lbs.',
                        ),
                      })
                      .optional()
                      .describe(
                        'Total weight of the entire cargo load in the vehicle, if available.',
                      ),
                  })
                  .optional()
                  .describe('The vehicle information to be used for the route calculation.'),
                station: z
                  .object({
                    station_id: z
                      .string()
                      .optional()
                      .describe('The unique identifier of the destination station, if available.'),
                    external_station_id: z
                      .string()
                      .optional()
                      .describe(
                        'The external identifier of the destination station, if available.',
                      ),
                  })
                  .optional()
                  .describe('Information about the destination station, if available.'),
              })
              .describe('Properties of the GeoJson Point object.'),
          }),
        )
        .default([])
        .optional()
        .describe(
          'A GeoJson Feature<Point> for the via of the route. This is an optional field. You can specify multiple via points.',
        ),
      operators: z
        .object({
          ranking: z
            .object({
              type: RouteOperatorsEnumZod.describe(
                'The type of the operator ranking, either "none" when we should not use any operator preferences, "preferred" when we should prefer the list of operators but still include other operators, or "required" when we should only use the list of operators provided in the request.',
              ),
              levels: z
                .object({
                  low: z
                    .array(
                      z.object({
                        id: z.string().describe('The unique identifier of the operator.'),
                        countries: z
                          .array(CountryCodeAlpha2EnumZod)
                          .optional()
                          .describe(
                            'List of country codes (ISO 3166-1 alpha-2) where the operator is available, for all countries omit this field.',
                          ),
                      }),
                    )
                    .optional()
                    .describe(
                      'List of low preference operators level for the route, if available.',
                    ),
                  medium: z
                    .array(
                      z.object({
                        id: z.string().describe('The unique identifier of the operator.'),
                        countries: z
                          .array(CountryCodeAlpha2EnumZod)
                          .optional()
                          .describe(
                            'List of country codes (ISO 3166-1 alpha-2) where the operator is available, for all countries omit this field.',
                          ),
                      }),
                    )
                    .optional()
                    .describe(
                      'List of medium preference operators level for the route, if available.',
                    ),
                  high: z
                    .array(
                      z.object({
                        id: z.string().describe('The unique identifier of the operator.'),
                        countries: z
                          .array(CountryCodeAlpha2EnumZod)
                          .optional()
                          .describe(
                            'List of country codes (ISO 3166-1 alpha-2) where the operator is available, for all countries omit this field.',
                          ),
                      }),
                    )
                    .optional()
                    .describe(
                      'List of high preference operators level for the route, if available.',
                    ),
                })
                .optional()
                .describe(
                  'Ranking information about the operator preferences levels of the route, if available.',
                ),
            })
            .optional()
            .describe(
              'Ranking information about the operator preferences of the route, if available.',
            ),
          exclude: z
            .array(
              z.object({
                id: z.string().describe('The unique identifier of the operator.'),
                countries: z
                  .array(CountryCodeAlpha2EnumZod)
                  .optional()
                  .describe(
                    'List of country codes (ISO 3166-1 alpha-2) where the operator should be excluded, to exclude all countries omit this field.',
                  ),
              }),
            )
            .optional()
            .describe('List of operators to exclude from the route calculation, if available.'),
        })
        .optional()
        .describe('Information about the operator configuration of the route, if available.'),
      season: RouteSeasonEnumZod.optional().describe(
        'The season to be used for the route calculation to simulate certain weather conditions, default is "current" which is using the current weather conditions.',
      ),
      alternative_station_radius: z
        .object({
          value: z
            .number()
            .min(0)
            .max(5000)
            .describe(
              'The radius around the route polyline to search for alternative stations around the destination in unit defined by `type` field.',
            ),
          type: DistanceEnumZod.describe(
            'The type of the radius value, e.g., "meter" for m, "foot" for ft, "kilometer" for km, "mile" for mi.',
          ),
        })
        .optional()
        .describe(
          'The radius around the route polyline to search for alternative stations around the destination.',
        ),
      departure_time: z
        .date()
        .optional()
        .describe(
          'The departure time for the route calculation, if available. If not specified, the current time is used.',
        ),
      avoid: z
        .array(RouteAvoidEnumZod)
        .optional()
        .describe('List of route features to avoid, such as toll roads or ferries.'),
      maximum_speed: z
        .object({
          value: z
            .number()
            .min(0)
            .max(200)
            .describe(
              'Maximum driving speed for the route calculation in the unit specified by the `type` field.',
            ),
          type: SpeedEnumZod.describe(
            'The type of the maximum driving speed value, e.g., "kilometers_per_hour" for km/h, "miles_per_hour" for mph.',
          ),
        })
        .optional()
        .describe('Maximum driving speed for the route calculation, if available.'),
    },
    async (input): Promise<CallToolResult> => {
      const variables = {
        createRouteInput: input,
      };

      return FetchAndProcessUtil.getItem<string>({
        itemName: 'create route',
        query: createRouteMutationQuery,
        variables,
        operationType: 'mutation',
        mapFunction: routeId =>
          `We started computing a new create route with ID "${routeId}". You should wait for the route to get computed using the \`wait_for_route\` tool.`,
      });
    },
  );
}
