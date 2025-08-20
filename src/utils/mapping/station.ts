import {
  Connector,
  ConnectorType,
  DistanceUnit,
  EVSE,
  HeavyVehiclesFacility,
  Maybe,
  OCPIAdditionalGeoLocation,
  OCPICapability,
  OCPIFacility,
  OCPIParkingRestriction,
  OCPIStatusSchedule,
  Operator,
  Station,
  StationAdhocAuthorisationPaymentMethod,
  StationHeavyVehiclesProperties,
  StationHeavyVehiclesRestrictions,
  StationPredictedOccupancy,
  StationRoaming,
  StationVehicleRestrictions,
  WeightUnit,
} from '@chargetrip/types';
import { MappingPricesUtil } from './prices';
import { MappingTariffUtil } from './tariff';
import { MappingUtil } from './util';

export class MappingStationUtil {
  /**
   * @description Maps the operator details of a station to a formatted string array.
   *
   * @param {string} title The title to display for the operator.
   * @param {Operator} operator The operator data transfer object to map.
   * @param {number} indent The indentation level for formatting the output.
   * @returns {string[]} An array of strings formatted with the operator details.
   */
  public static mapOperator({
    title,
    operator,
    indent = 0,
  }: {
    title: string;
    operator: Operator | undefined;
    indent?: number;
  }): string[] {
    if (!operator) {
      return [];
    }

    const indentTabs = '\t'.repeat(indent);

    return [
      `${indentTabs}- **${title}**: ${operator.name ?? 'Unknown'} ${operator.id ? `(ID: ${operator.id})` : ''}`,
    ];
  }

  /**
   * @description Maps a station to a formatted string array for display.
   *
   * @param {Station} station The station data transfer object to map.
   * @param {number} indent The indentation level for formatting the output.
   * @returns {string[]} An array of strings formatted with the station details.
   */
  public static mapStationList({
    station,
    indent = 0,
  }: {
    station: Station;
    indent?: number;
  }): string[] {
    const indentTabs = '\t'.repeat(indent);

    return [
      `${indentTabs}- **${station.name}** (station ID: ${station.id}) has the following details:`,
      `${indentTabs}\t- **Country Code**: ${station.country_code ?? 'Not specified'}`,
      `${indentTabs}\t- **Party ID**: ${station.party_id ?? 'Not specified'}`,
      ...(station.location?.coordinates
        ? [`${indentTabs}\t- **Location**: [${station.location.coordinates.join(', ')}]`]
        : []),
      `${indentTabs}\t- **Speed**: ${station.speed ?? 'Not specified'}`,
      ...MappingStationUtil.mapOperator({
        title: 'Operator',
        operator: station.operator ?? undefined,
        indent: indent + 1,
      }),
    ];
  }

  /**
   * @description Maps a station to a formatted string array for display.
   *
   * @param {Station} station The station data transfer object to map.
   * @param {number} indent The indentation level for formatting the output.
   * @param {object} units The units for distance and weight.
   * @param {DistanceUnit} units.distanceUnit The unit of distance.
   * @param {WeightUnit} units.weightUnit The unit of weight.
   * @returns {string[]} An array of strings formatted with the station details.
   */
  public static mapStation({
    station,
    indent = 0,
    units,
  }: {
    station: Station;
    indent?: number;
    units: { distanceUnit: DistanceUnit; weightUnit: WeightUnit };
  }): string[] {
    const indentTabs = '\t'.repeat(indent);

    return [
      `${indentTabs}**${station.name}** (charging station ID: _${station.id}_) has the following details:`,
      `${indentTabs}- **Party ID**: ${station.party_id ?? 'Not specified'}`,
      `${indentTabs}- **Country Code**: ${station.country_code ?? 'Not specified'}`,
      ...MappingUtil.mapAddress({ address: station.physical_address ?? undefined, indent }),
      `${indentTabs}- **Access type**: ${station.access_type ?? 'Not specified'}`,
      `${indentTabs}- **Coordinates**: [${(station.location?.coordinates ?? []).join(', ')}]`,
      `${indentTabs}- **Elevation**: ${station.elevation ?? 'Not specified'} ${units.distanceUnit}`,
      `${indentTabs}- **Last Updated**: ${station.last_updated ?? 'Not specified'}`,
      `${indentTabs}- **Location Category**: ${station.location_category ?? 'Not specified'}`,
      ...MappingUtil.mapEnergyMix({ energyMix: station.energy_mix ?? undefined, indent }),
      ...MappingStationUtil.mapEntranceForNavigation({
        entranceForNavigation: station.entrance_for_navigation ?? undefined,
        indent,
      }),
      ...MappingStationUtil.mapFacilitiesAndAmenities({
        facilities: station.facilities,
        amenities: (station.amenities ?? undefined) as Record<string, number> | undefined,
        indent,
      }),
      ...MappingStationUtil.mapVehicles({
        vehicleRestrictions: station.vehicle_restrictions ?? undefined,
        heavyVehiclesProperties: station.heavy_vehicles_properties ?? undefined,
        heavyVehiclesRestrictions: station.heavy_vehicles_restrictions ?? undefined,
        units,
        indent,
      }),
      ...MappingUtil.mapImages({ images: station.images, indent }),
      ...MappingUtil.mapOpeningTimes({ openingTimes: station.opening_times, indent }),
      `${indentTabs}- **Support Phone Number**: ${station.support_phone_number ?? 'Not specified'}`,
      `${indentTabs}- **Charging when closed**: ${station.charging_when_closed ? 'Yes' : 'No'}`,
      ...MappingStationUtil.mapOperator({
        title: 'Operator',
        operator: station.operator ?? undefined,
        indent,
      }),
      ...MappingStationUtil.mapOperator({
        title: 'SubOperator',
        operator: station.suboperator ?? undefined,
        indent,
      }),
      ...MappingStationUtil.mapOperator({
        title: 'Owner',
        operator: station.owner ?? undefined,
        indent,
      }),
      `${indentTabs}- **Parking Type**: ${station.parking_type ?? 'Not specified'}`,
      `${indentTabs}- **Realtime**: ${station.realtime ? 'Yes' : 'No'}`,
      ...MappingStationUtil.mapReliabilityScore({
        reliability_score: station.reliability_score ?? undefined,
        indent,
      }),
      ...MappingStationUtil.mapPredictedOccupancy({
        predictedOccupancy: station.predicted_occupancy ?? undefined,
        indent,
      }),
      ...MappingStationUtil.mapRelatedLocations({
        relatedLocations: station.related_locations ?? undefined,
        indent,
      }),
      ...MappingStationUtil.mapStationRoaming({ roaming: station.roaming ?? undefined, indent }),
      `${indentTabs}- **Maximum charging speed**: ${station.speed ?? 'Not specified'}`,
      `${indentTabs}- **Best availability status**: ${station.status ?? 'Not specified'}`,
      `${indentTabs}- **Time Zone**: ${station.time_zone ?? 'Not specified'}`,
      ...MappingStationUtil.mapAdHocAuthorisationPaymentMethods({
        adhocAuthorisationPaymentMethods: station.adhoc_authorisation_payment_method ?? undefined,
        indent,
      }),
      `${indentTabs}- **Charging behavior**: ${station.charging_behaviour?.code ?? 'Not specified'} - ${station.charging_behaviour?.description ?? 'No description'}`,
      `${indentTabs}- **EVSEs**:`,
      ...(station.evses ?? []).map(evse =>
        MappingStationUtil.mapStationEvse({ evse: evse ?? undefined, indent: indent + 1 }).join(
          '\n',
        ),
      ),
    ];
  }

  /**
   * @description Maps the reliability score of a station to a formatted string array.
   *
   * @param {number | undefined} reliability_score - The reliability score of the station.
   * @param {number} [indent=0] - The number of tabs to indent the output.
   * @returns {string[]} An array of strings representing the formatted reliability score.
   */
  public static mapReliabilityScore({
    reliability_score,
    indent = 0,
  }: {
    reliability_score: number | undefined;
    indent?: number;
  }): string[] {
    if (!reliability_score && reliability_score !== 0) {
      return [];
    }

    const indentTabs = '\t'.repeat(indent);

    return [
      `${indentTabs}- **Reliability Score**: ${reliability_score} of 5 (${Math.floor((reliability_score / 5) * 100)}%)`,
    ];
  }

  /**
   * @description Formats the entrance for navigation into a structured string array.
   *
   * @param {OCPIAdditionalGeoLocation[]} entranceForNavigation - The entrance for navigation data.
   * @param {number} indent - The number of tabs to indent the formatted string.
   * @returns {string[]} An array of strings representing the formatted entrance for navigation details.
   */
  public static mapEntranceForNavigation({
    entranceForNavigation,
    indent = 0,
  }: {
    entranceForNavigation: OCPIAdditionalGeoLocation[] | undefined;
    indent?: number;
  }): string[] {
    if (!entranceForNavigation || entranceForNavigation.length === 0) {
      return [];
    }

    const indentTabs = '\t'.repeat(indent);
    const result: string[] = [];
    for (const entrance of entranceForNavigation) {
      if (!entrance.name?.text && !entrance.longitude && !entrance.latitude) {
        continue; // Skip if any required field is missing
      }

      result.push(
        `${indentTabs}\t- **${entrance.name?.text ?? ''}**: [${entrance.longitude}, ${entrance.latitude}]`,
      );
    }
    if (result.length > 0) {
      result.unshift(`${indentTabs}- **Entrance for Navigation**:`);
    }

    return result;
  }

  /**
   * @description Formats the heavy vehicles properties and restrictions into a structured string array.
   *
   * @param {StationVehicleRestrictions} vehicleRestrictions - The restrictions of the vehicle.
   * @param {StationHeavyVehiclesProperties} heavyVehiclesProperties - The properties of heavy vehicles.
   * @param {StationHeavyVehiclesRestrictions} heavyVehiclesRestrictions - The restrictions of heavy vehicles.
   * @param {object} units - The units for distance and weight.
   * @param {DistanceUnit} units.distanceUnit - The unit for distance.
   * @param {WeightUnit} units.weightUnit - The unit for weight.
   * @param {number} indent - The number of tabs to indent the formatted string.
   * @returns {string[]} An array of strings representing the formatted heavy vehicles details.
   */
  public static mapVehicles({
    vehicleRestrictions,
    heavyVehiclesProperties,
    heavyVehiclesRestrictions,
    units,
    indent = 0,
  }: {
    vehicleRestrictions?: StationVehicleRestrictions | undefined;
    heavyVehiclesProperties?: StationHeavyVehiclesProperties | undefined;
    heavyVehiclesRestrictions?: StationHeavyVehiclesRestrictions | undefined;
    units: { distanceUnit: DistanceUnit; weightUnit: WeightUnit };
    indent?: number;
  }): string[] {
    const indentTabs = '\t'.repeat(indent);
    const result: string[] = [];

    if (heavyVehiclesProperties) {
      result.push(
        `${indentTabs}- **Heavy Vehicles Properties**:`,
        `${indentTabs}\t- ${heavyVehiclesProperties?.allows_dangerous_goods ? 'Allows Dangerous Goods' : 'Does not allow Dangerous Goods'}`,
        `${indentTabs}\t- ${heavyVehiclesProperties?.allows_overnight_parking ? 'Allows Overnight Parking' : 'Does not allow Overnight Parking'}`,
        `${indentTabs}\t- ${heavyVehiclesProperties?.allows_rigid_vehicles ? 'Allows Rigid Vehicles' : 'Does not allow Rigid Vehicles'}`,
        `${indentTabs}\t- ${heavyVehiclesProperties?.is_dedicated ? 'Is dedicated' : 'Is not dedicated'}`,
        `${indentTabs}\t- ${heavyVehiclesProperties?.is_drive_through ? 'Is drive through' : 'Is not drive through'}`,
        `${indentTabs}\t- ${heavyVehiclesProperties?.is_trailer_accessible ? 'Is trailer accessible' : 'Is not trailer accessible'}`,
        ...((heavyVehiclesProperties?.facilities ?? []).length > 0
          ? [
              `${indentTabs}\t- **Facilities**: ${(heavyVehiclesProperties.facilities as HeavyVehiclesFacility[]).join(', ')}`,
            ]
          : []),
      );
    }

    if (heavyVehiclesRestrictions) {
      const heavyVehiclesRestrictionsResult: string[] = [];

      if (
        Array.isArray(heavyVehiclesRestrictions?.allowed_types_EU) &&
        heavyVehiclesRestrictions?.allowed_types_EU.length > 0
      ) {
        heavyVehiclesRestrictionsResult.push(
          `${indentTabs}\t- **European category**: ${heavyVehiclesRestrictions?.allowed_types_EU.join(', ')}`,
        );
      }
      if (
        heavyVehiclesRestrictions?.height !== undefined &&
        heavyVehiclesRestrictions?.height !== null
      ) {
        heavyVehiclesRestrictionsResult.push(
          `${indentTabs}\t- **Height**: ${heavyVehiclesRestrictions?.height} ${units.distanceUnit}`,
        );
      }
      if (
        heavyVehiclesRestrictions?.width !== undefined &&
        heavyVehiclesRestrictions?.width !== null
      ) {
        heavyVehiclesRestrictionsResult.push(
          `${indentTabs}\t- **Width**: ${heavyVehiclesRestrictions?.width} ${units.distanceUnit}`,
        );
      }
      if (
        heavyVehiclesRestrictions?.length !== undefined &&
        heavyVehiclesRestrictions?.length !== null
      ) {
        heavyVehiclesRestrictionsResult.push(
          `${indentTabs}\t- **Length**: ${heavyVehiclesRestrictions?.length} ${units.distanceUnit}`,
        );
      }
      if (
        heavyVehiclesRestrictions?.mass !== undefined &&
        heavyVehiclesRestrictions?.mass !== null
      ) {
        heavyVehiclesRestrictionsResult.push(
          `${indentTabs}\t- **Weight**: ${heavyVehiclesRestrictions?.mass} ${units.weightUnit}`,
        );
      }

      if (heavyVehiclesRestrictionsResult.length > 0) {
        result.push(`${indentTabs}- **Heavy Vehicles Restrictions**:`);
        result.push(...heavyVehiclesRestrictionsResult);
      }
    }

    if (vehicleRestrictions) {
      const vehicleRestrictionsResult: string[] = [];
      if (vehicleRestrictions.height !== undefined && vehicleRestrictions.height !== null) {
        vehicleRestrictionsResult.push(
          `${indentTabs}\t- **Height**: ${vehicleRestrictions?.height} ${units.distanceUnit}`,
        );
      }
      if (vehicleRestrictions.mass !== undefined && vehicleRestrictions.mass !== null) {
        vehicleRestrictionsResult.push(
          `${indentTabs}\t- **Weight**: ${vehicleRestrictions?.mass} ${units.weightUnit}`,
        );
      }
      if (vehicleRestrictions.length !== undefined && vehicleRestrictions.length !== null) {
        vehicleRestrictionsResult.push(
          `${indentTabs}\t- **Length**: ${vehicleRestrictions?.length} ${units.distanceUnit}`,
        );
      }
      if (vehicleRestrictions.width !== undefined && vehicleRestrictions.width !== null) {
        vehicleRestrictionsResult.push(
          `${indentTabs}\t- **Width**: ${vehicleRestrictions?.width} ${units.distanceUnit}`,
        );
      }

      if (vehicleRestrictionsResult.length > 0) {
        result.push(`${indentTabs}- **Vehicle Restrictions**:`);
        result.push(...vehicleRestrictionsResult);
      }
    }

    return result;
  }

  /**
   * @description Formats the facilities and amenities into a structured string array.
   *
   * @param {OCPIFacility[]} facilities - The list of facilities available at the station.
   * @param {Record<string, number>} amenities - The amenities available at the station.
   * @param {number} indent - The number of tabs to indent the formatted string.
   * @returns {string[]} An array of strings representing the formatted facilities and amenities details.
   */
  public static mapFacilitiesAndAmenities({
    facilities,
    amenities,
    indent = 0,
  }: {
    facilities: Maybe<Array<Maybe<OCPIFacility>>> | undefined;
    amenities?: Record<string, number> | undefined;
    indent?: number;
  }): string[] {
    const indentTabs = '\t'.repeat(indent);
    const result: string[] = [];

    if (facilities && facilities.length > 0) {
      result.push(`${indentTabs}- **Facilities**: ${facilities.join(', ')}`);
    }

    if (amenities && Object.keys(amenities).length > 0) {
      result.push(`${indentTabs}- **Amenities**:`);
      for (const [key, value] of Object.entries(amenities)) {
        result.push(`${indentTabs}\t- ${value} ${key}s`);
      }
    }

    return result;
  }

  /**
   * @description Formats the predicted occupancy into a structured string array.
   *
   * @param {Maybe<Array<Maybe<StationPredictedOccupancy>>>} predictedOccupancy - The predicted occupancy data.
   * @param {number} indent - The number of tabs to indent the formatted string.
   * @returns {string[]} An array of strings representing the formatted predicted occupancy details.
   */
  public static mapPredictedOccupancy({
    predictedOccupancy,
    indent = 0,
  }: {
    predictedOccupancy?: Maybe<Array<Maybe<StationPredictedOccupancy>>> | undefined;
    indent?: number;
  }): string[] {
    if (!predictedOccupancy || predictedOccupancy.length === 0) {
      return [];
    }

    const indentTabs = '\t'.repeat(indent);

    return [
      `${indentTabs}- **Predicted occupancy**:`,
      ...predictedOccupancy.map(
        occupancy =>
          `${indentTabs}\t- ${MappingUtil.mapWeekday(occupancy?.weekday ?? undefined)} between ${occupancy?.period_begin ?? ''} and ${occupancy?.period_end ?? ''} will be a predicted occupancy of ${Math.round(((occupancy?.occupancy ?? 0) / 10) * 100)}%`,
      ),
    ];
  }

  /**
   * @description Formats the related locations into a structured string array.
   *
   * @param {Maybe<Array<Maybe<OCPIAdditionalGeoLocation>>>} relatedLocations - The related locations data.
   * @param {number} indent - The number of tabs to indent the formatted string.
   * @returns {string[]} An array of strings representing the formatted related locations details.
   */
  public static mapRelatedLocations({
    relatedLocations,
    indent = 0,
  }: {
    relatedLocations?: Maybe<Array<Maybe<OCPIAdditionalGeoLocation>>> | undefined;
    indent?: number;
  }): string[] {
    if (!relatedLocations || relatedLocations.length === 0) {
      return [];
    }

    const indentTabs = '\t'.repeat(indent);
    const result: string[] = [];
    for (const loc of relatedLocations) {
      if (!loc || (!loc.name?.text && !loc.latitude && !loc.longitude)) {
        continue; // Skip if any required field is missing
      }

      result.push(`${indentTabs}\t- ${loc.name?.text ?? ''} [${loc.latitude}, ${loc.longitude}]`);
    }

    if (result.length > 0) {
      result.unshift(`${indentTabs}- **Related locations**:`);
    }

    return result;
  }

  /**
   * @description Formats the station roaming information into a structured string array.
   *
   * @param {Maybe<Array<Maybe<StationRoaming>>>} roaming - The roaming information of the station.
   * @param {number} indent - The number of tabs to indent the formatted string.
   * @returns {string[]} An array of strings representing the formatted roaming details.
   */
  public static mapStationRoaming({
    roaming,
    indent = 0,
  }: {
    roaming?: Maybe<Array<Maybe<StationRoaming>>> | undefined;
    indent?: number;
  }): string[] {
    if (!roaming || roaming.length === 0) {
      return [];
    }

    const indentTabs = '\t'.repeat(indent);
    return [
      `${indentTabs}- **Roaming**:`,
      ...roaming.map(roam =>
        [
          `${indentTabs}\t- **Partner ID**: ${roam?.partner_id ?? 'Not specified'}`,
          `${indentTabs}\t\t- **EMSP**: ${roam?.emsp ?? 'Not specified'}`,
          `${indentTabs}\t\t- **Card**: ${roam?.card ?? 'Not specified'}`,
          `${indentTabs}\t\t- **Android App Link**: ${roam?.android_app_link ?? 'Not specified'}`,
          `${indentTabs}\t\t- **iOS App Link**: ${roam?.ios_app_link ?? 'Not specified'}`,
        ].join('\n'),
      ),
    ];
  }

  /**
   * @description Formats the ad-hoc authorisation payment methods into a structured string array.
   *
   * @param {StationAdhocAuthorisationPaymentMethod[]} adhocAuthorisationPaymentMethods - The ad-hoc authorisation payment methods.
   * @param {number} indent - The number of tabs to indent the formatted string.
   * @returns {string[]} An array of strings representing the formatted ad-hoc authorisation payment methods details.
   */
  public static mapAdHocAuthorisationPaymentMethods({
    adhocAuthorisationPaymentMethods,
    indent = 0,
  }: {
    adhocAuthorisationPaymentMethods?: StationAdhocAuthorisationPaymentMethod[];
    indent?: number;
  }): string[] {
    if (!adhocAuthorisationPaymentMethods || adhocAuthorisationPaymentMethods.length === 0) {
      return [];
    }

    const indentTabs = '\t'.repeat(indent);

    return [
      `${indentTabs}- **Adhoc authorisation payment methods**:`,
      ...adhocAuthorisationPaymentMethods.map(method => `${indentTabs}\t- ${method}`),
    ];
  }

  /**
   * @description Formats the EVSE details into a structured string array.
   *
   * @param {IOcpiEvse} evse - The EVSE to format.
   * @param {number} indent - The number of tabs to indent the formatted string.
   * @returns {string[]} An array of strings representing the formatted EVSE details.
   */
  public static mapStationEvse({
    evse,
    indent = 0,
  }: {
    evse?: EVSE | undefined;
    indent?: number;
  }): string[] {
    if (!evse) {
      return [];
    }

    const indentTabs = '\t'.repeat(indent);

    return [
      `${indentTabs}- **UID**: ${evse.uid}`,
      `${indentTabs}\t- **EVSE ID**: ${evse.evse_id ?? 'Not specified'}`,
      `${indentTabs}\t- **Status**: ${evse.status ?? 'Not specified'}`,
      ...MappingStationUtil.mapStatusSchedule({
        statusSchedule: evse.status_schedule ?? undefined,
        indent: indent + 1,
      }),
      ...MappingStationUtil.mapCapabilities({
        capabilities: evse.capabilities ?? undefined,
        indent: indent + 1,
      }),
      ...(evse.coordinates?.longitude && evse.coordinates?.latitude
        ? [
            `${indentTabs}\t- **Coordinates**: [${evse.coordinates.longitude}, ${evse.coordinates.latitude}]`,
          ]
        : []),
      ...(evse.floor_level ? [`${indentTabs}\t- **Floor level**: ${evse.floor_level}`] : []),
      ...(evse.last_updated ? [`${indentTabs}\t- **Last Updated**: ${evse.last_updated}`] : []),
      ...MappingUtil.mapImages({ images: evse.images, indent }),
      ...(evse.physical_reference
        ? [`${indentTabs}\t- **Physical reference**: ${evse.physical_reference}`]
        : []),
      ...MappingStationUtil.mapParkingRestrictions({
        parkingRestrictions: evse.parking_restrictions ?? undefined,
        indent: indent + 1,
      }),
      `${indentTabs}\t- **Connectors**:`,
      ...(evse.connectors ?? []).map(connector =>
        MappingStationUtil.mapStationConnector({
          connector: connector ?? undefined,
          indent: indent + 2,
        }).join('\n'),
      ),
    ].filter(Boolean);
  }

  /**
   * @description Formats the status schedule into a structured string array.
   *
   * @param {Maybe<Array<Maybe<OCPIStatusSchedule>>>} statusSchedule - The status schedule data.
   * @param {number} indent - The number of tabs to indent the formatted string.
   * @returns {string[]} An array of strings representing the formatted status schedule details.
   */
  public static mapStatusSchedule({
    statusSchedule,
    indent = 0,
  }: {
    statusSchedule: Maybe<Array<Maybe<OCPIStatusSchedule>>> | undefined;
    indent?: number;
  }): string[] {
    if (!statusSchedule || statusSchedule.length === 0) {
      return [];
    }

    const indentTabs = '\t'.repeat(indent);
    return [
      `${indentTabs}- **Status Schedule**:`,
      ...(statusSchedule
        .map(schedule =>
          schedule
            ? `${indentTabs}\t- Between ${schedule.period_begin} and ${schedule.period_end} the status will be ${schedule.status}`
            : null,
        )
        .filter(Boolean) as string[]),
    ];
  }

  /**
   * @description Formats the capabilities into a structured string array.
   *
   * @param {Maybe<Array<Maybe<OCPICapability>>>} capabilities - The list of capabilities of the EVSE.
   * @param {number} indent - The number of tabs to indent the formatted string.
   * @returns {string[]} An array of strings representing the formatted capabilities details.
   */
  public static mapCapabilities({
    capabilities,
    indent = 0,
  }: {
    capabilities?: Maybe<Array<Maybe<OCPICapability>>> | undefined;
    indent?: number;
  }): string[] {
    if (!capabilities || capabilities.length === 0) {
      return [];
    }

    const indentTabs = '\t'.repeat(indent);
    const result: string[] = capabilities
      .map(capability => (capability ? `${indentTabs}\t- ${capability}` : null))
      .filter(Boolean) as string[];

    if (result.length > 0) {
      result.unshift(`${indentTabs}- **Capabilities**:`);
    }

    return result;
  }

  /**
   * @description Formats the parking restrictions into a structured string array.
   *
   * @param {Maybe<Array<Maybe<OCPIParkingRestriction>>>} parkingRestrictions - The list of parking restrictions.
   * @param {number} indent - The number of tabs to indent the formatted string.
   * @returns {string[]} An array of strings representing the formatted parking restrictions details.
   */
  public static mapParkingRestrictions({
    parkingRestrictions,
    indent = 0,
  }: {
    parkingRestrictions?: Maybe<Array<Maybe<OCPIParkingRestriction>>> | undefined;
    indent?: number;
  }): string[] {
    if (!parkingRestrictions || parkingRestrictions.length === 0) {
      return [];
    }

    const indentTabs = '\t'.repeat(indent);
    const result: string[] = parkingRestrictions
      .map(restriction => (restriction ? `${indentTabs}\t- ${restriction}` : null))
      .filter(Boolean) as string[];

    if (result.length > 0) {
      result.unshift(`${indentTabs}- **Parking Restrictions**:`);
    }

    return result;
  }

  /**
   * @description Formats the station connector into a structured string array.
   *
   * @param {Connector} connector - The connector to format.
   * @param {number} indent - The number of tabs to indent the formatted string.
   * @returns {string[]} An array of strings representing the formatted connector details.
   */
  public static mapStationConnector({
    connector,
    indent,
  }: {
    connector?: Connector | undefined;
    indent: number;
  }): string[] {
    if (!connector) {
      return [];
    }

    const indentTabs = '\t'.repeat(indent);

    return [
      `${indentTabs}- **ID**: ${connector.id}`,
      `${indentTabs}\t- **Standard**: ${MappingUtil.mapConnectorType(connector.standard as ConnectorType)}`,
      `${indentTabs}\t- **Power**: ${connector.power ?? 'NaN'} kWh`,
      ...(connector.max_amperage !== undefined && connector.max_amperage !== null
        ? [`${indentTabs}\t- **Max amperage**: ${connector.max_amperage} A`]
        : []),
      ...(connector.max_electric_power !== undefined && connector.max_electric_power !== null
        ? [`${indentTabs}\t- **Max electric power**: ${connector.max_electric_power} Wh`]
        : []),
      ...(connector.max_voltage !== undefined && connector.max_voltage !== null
        ? [`${indentTabs}\t- **Max voltage**: ${connector.max_voltage} V`]
        : []),
      ...(connector.power_type !== undefined && connector.power_type !== null
        ? [`${indentTabs}\t- **Power type**: ${connector.power_type}`]
        : []),
      ...(connector.format !== undefined && connector.format !== null
        ? [`${indentTabs}\t- **Format**: ${connector.format}`]
        : []),
      ...(connector.last_updated !== undefined && connector.last_updated !== null
        ? [`${indentTabs}\t- **Last Updated**: ${connector.last_updated}`]
        : []),
      ...(connector.terms_and_conditions !== undefined && connector.terms_and_conditions !== null
        ? [`${indentTabs}\t- **Terms and conditions**: ${connector.terms_and_conditions}`]
        : []),
      ...MappingPricesUtil.mapStationPrices({
        prices: connector.prices ?? undefined,
        indent: indent + 1,
      }),
      ...MappingTariffUtil.mapTariffs({
        tariffs: connector.tariff ?? undefined,
        indent: indent + 1,
      }),
    ].filter(Boolean);
  }
}
