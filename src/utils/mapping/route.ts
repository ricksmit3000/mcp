import {
  DistanceUnit,
  RouteDetails,
  RouteResponse,
  StateOfChargeUnit,
  TemperatureUnit,
  WeightUnit,
} from '@chargetrip/types';

export class MappingRouteUtil {
  /**
   * @description Maps a route response to a formatted string array.
   *
   * @param {RouteResponse} route - The route response to map.
   * @param {DistanceUnit} distanceUnit - The unit of distance to use.
   * @param {StateOfChargeUnit} stateOfChargeUnit - The unit of state of charge to use.
   * @param {WeightUnit} weightUnit - The unit of weight to use.
   * @param {TemperatureUnit} temperatureUnit - The unit of temperature to use.
   * @param {number} [indent=0] - The number of tabs to indent the output.
   * @returns {string[]} An array of strings representing the formatted route details.
   */
  public static mapRoute({
    route,
    distanceUnit,
    stateOfChargeUnit,
    weightUnit,
    temperatureUnit,
    indent = 0,
  }: {
    route: RouteResponse;
    distanceUnit: DistanceUnit;
    stateOfChargeUnit: StateOfChargeUnit;
    weightUnit: WeightUnit;
    temperatureUnit: TemperatureUnit;
    indent?: number;
  }): string[] {
    const indentTabs = '\t'.repeat(indent);

    return [
      `${indentTabs}Route with ID **${route.id}** has the following details:`,
      `${indentTabs}\t- **Status**: ${route.status}`,
      ...MappingRouteUtil.mapRouteDetails({
        title: 'Recommended Alternative',
        distanceUnit: distanceUnit,
        stateOfChargeUnit: stateOfChargeUnit,
        weightUnit: weightUnit,
        temperatureUnit: temperatureUnit,
        routeDetails: route.recommended ?? undefined,
        indent: indent + 1,
      }),
    ];
  }

  /**
   * @description Maps route details to a formatted string array.
   *
   * @param {string} title - The title of the route details.
   * @param {RouteDetails} routeDetails - The route details to map.
   * @param {number} [indent=0] - The number of tabs to indent the output.
   * @param {DistanceUnit} distanceUnit - The unit of distance to use.
   * @param {StateOfChargeUnit} stateOfChargeUnit - The unit of state of charge to use.
   * @param {WeightUnit} weightUnit - The unit of weight to use.
   * @param {TemperatureUnit} temperatureUnit - The unit of temperature to use.
   * @returns {string[]} An array of strings representing the formatted route details.
   */
  public static mapRouteDetails({
    title,
    routeDetails,
    indent = 0,
    distanceUnit,
    stateOfChargeUnit,
    weightUnit,
    temperatureUnit,
  }: {
    title: string;
    routeDetails: RouteDetails | undefined;
    indent?: number;
    distanceUnit: DistanceUnit;
    stateOfChargeUnit: StateOfChargeUnit;
    weightUnit: WeightUnit;
    temperatureUnit: TemperatureUnit;
  }): string[] {
    if (!routeDetails) {
      return [];
    }

    const indentTabs = '\t'.repeat(indent);

    return [
      `${indentTabs}- **${title}**:`,
      `${indentTabs}\t- **ID**: ${routeDetails.id}`,
      `${indentTabs}\t- **Number of charging stop**: ${routeDetails.charges ?? ''}`,
      `${indentTabs}\t- **Energy consumption**: ${routeDetails.consumption ?? ''} kW`,
      `${indentTabs}\t- **Distance**: ${routeDetails.distance ?? ''} ${distanceUnit}`,
      `${indentTabs}\t- **Duration**:`,
      `${indentTabs}\t\t- **Total duration of the trip**: ${routeDetails.durations?.total ?? ''} seconds`,
      `${indentTabs}\t\t- **While driving**: ${routeDetails.durations?.driving ?? ''} seconds`,
      `${indentTabs}\t\t- **While charging**: ${routeDetails.durations?.charging ?? ''} seconds`,
      ...(routeDetails.durations?.ferry
        ? [`${indentTabs}\t\t- **Spent on ferries**: ${routeDetails.durations.ferry} seconds`]
        : []),
      ...(routeDetails.durations?.stopover
        ? [
            `${indentTabs}\t\t- **Spent on planned stops**: ${routeDetails.durations.stopover} seconds`,
          ]
        : []),
      `${indentTabs}\t- **Elevation**:`,
      `${indentTabs}\t\t- **Going up**: ${routeDetails.elevation?.up ?? ''} ${distanceUnit}`,
      `${indentTabs}\t\t- **Doing down**: ${routeDetails.elevation?.down ?? ''} ${distanceUnit}`,
      `${indentTabs}\t\t- **Maximum elevation height**: ${routeDetails.elevation?.maximum ?? ''} ${distanceUnit}`,
      `${indentTabs}\t\t- **Minimum elevation height**: ${routeDetails.elevation?.minimum ?? ''} ${distanceUnit}`,
      `${indentTabs}\t- **Legs**:`,
      ...routeDetails.legs.map(leg =>
        [
          `${indentTabs}\t\t- Leg from ${leg.origin?.properties?.name} [${leg.origin?.geometry?.coordinates}] to ${leg.destination?.properties?.name} [${leg.destination?.geometry?.coordinates.join(', ')}]:`,
          `${indentTabs}\t\t\t- **Type of the leg**: ${leg.type}`,
          `${indentTabs}\t\t\t- **Energy consumption**: ${leg.consumption ?? ''} kWh`,
          `${indentTabs}\t\t\t- **Distance**: ${leg.distance ?? ''} ${distanceUnit}`,
          `${indentTabs}\t\t\t- **Duration**:`,
          `${indentTabs}\t\t\t\t- **Total duration of the trip**: ${leg.durations?.total ?? ''} seconds`,
          `${indentTabs}\t\t\t\t- **While driving**: ${leg.durations?.driving ?? ''} seconds`,
          `${indentTabs}\t\t\t\t- **While charging**: ${leg.durations?.charging ?? ''} seconds`,
          ...(leg.durations?.ferry
            ? [`${indentTabs}\t\t\t\t- **Spent on the ferries**: ${leg.durations.ferry} seconds`]
            : []),
          ...(leg.durations?.stopover
            ? [
                `${indentTabs}\t\t\t\t- **Spend on planned stops**: ${leg.durations.stopover} seconds`,
              ]
            : []),
          `${indentTabs}\t\t\t- **Tags**: ${(leg.tags ?? ['None']).join(', ')}`,
          ...(leg.station?.station_id
            ? [
                `${indentTabs}\t\t\t- **Station**:`,
                `${indentTabs}\t\t\t\t- **Station ID**: ${leg.station.station_id}`,
                `${indentTabs}\t\t\t\t- **EVSE ID**: ${leg.station.evse_id ?? 'Not specified'}`,
                `${indentTabs}\t\t\t\t- **Connector ID**: ${leg.station.connector_id ?? 'Not specified'}`,
                `${indentTabs}\t\t\t- **Range after charge at the end of the leg**: ${leg.range_after_charge ?? ''} ${stateOfChargeUnit}`,
              ]
            : []),
          `${indentTabs}\t\t\t- **Range at Origin**: ${leg.range_at_origin ?? ''} ${stateOfChargeUnit}`,
          `${indentTabs}\t\t\t- **Range at Destination**: ${leg.range_at_destination ?? ''} ${stateOfChargeUnit}`,
          `${indentTabs}\t\t\t- **Origin**:`,
          `${indentTabs}\t\t\t\t- **Name**: ${leg.origin.properties?.name ?? 'Not specified'}`,
          `${indentTabs}\t\t\t\t- **Coordinates**: [${leg.origin.geometry.coordinates.join(', ')}]`,
          `${indentTabs}\t\t\t\t- **Temperature**: ${leg.origin.properties?.temperature ?? 'Not specified'} ${temperatureUnit}`,
          `${indentTabs}\t\t\t\t- **Air pressure**: ${leg.origin.properties?.air_pressure ?? 'Not specified'} Pa`,
          `${indentTabs}\t\t\t\t- **Solar irradiance**: ${leg.origin.properties?.solar_irradiance ?? 'Not specified'}`,
          `${indentTabs}\t\t\t\t- **Total Cargo Weight**: ${leg.origin.properties?.total_cargo_weight ?? '0'} ${weightUnit}`,
          `${indentTabs}\t\t\t\t- **Total Occupant Weight**: ${leg.origin.properties?.total_occupant_weight ?? '0'} ${weightUnit}`,
          `${indentTabs}\t\t\t- **Destination**:`,
          `${indentTabs}\t\t\t\t- **Name**: ${leg.destination.properties?.name ?? 'Not specified'}`,
          `${indentTabs}\t\t\t\t- **Coordinates**: [${leg.destination.geometry.coordinates.join(', ')}]`,
          `${indentTabs}\t\t\t\t- **Temperature**: ${leg.destination.properties?.temperature ?? 'Not specified'} ${temperatureUnit}`,
          `${indentTabs}\t\t\t\t- **Air pressure**: ${leg.destination.properties?.air_pressure ?? 'Not specified'} Pa`,
          `${indentTabs}\t\t\t\t- **Solar irradiance**: ${leg.destination.properties?.solar_irradiance ?? 'Not specified'}`,
          `${indentTabs}\t\t\t\t- **Total Cargo Weight**: ${leg.destination.properties?.total_cargo_weight ?? '0'} ${weightUnit}`,
          `${indentTabs}\t\t\t\t- **Total Occupant Weight**: ${leg.destination.properties?.total_occupant_weight ?? '0'} ${weightUnit}`,
        ].join('\n'),
      ),
      `${indentTabs}\t- **Range at Origin**: ${routeDetails.range_at_origin} ${stateOfChargeUnit}`,
      `${indentTabs}\t- **Range at Destination**: ${routeDetails.range_at_destination} ${stateOfChargeUnit}`,
      `${indentTabs}\t- **Tags**: ${(routeDetails.tags ?? ['None']).join(', ')}`,
      ...((routeDetails.alternative_stations ?? []).length > 0
        ? [
            `${indentTabs}\t- **Alternative Stations**:`,
            ...routeDetails.alternative_stations.map(
              station =>
                `${indentTabs}\t\t- Station at [${station.location.coordinates.join(', ')}] with speed ${station.speed} and status ${station.status}`,
            ),
          ]
        : []),
    ];
  }
}
