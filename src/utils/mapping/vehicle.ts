import {
  AccelerationUnit,
  ConnectProvider,
  DistanceUnit,
  MeasurementUnit,
  SpeedUnit,
  Vehicle,
  VehicleConnector,
  VehicleDrivetrainType,
  VehicleList,
  VehicleRegion,
  WeightUnit,
} from '@chargetrip/types';
import { TextUtil } from '../text';
import { MappingUtil } from './util';

export class MappingVehicleUtil {
  /**
   * @description Maps a VehicleDrivetrain enum value to a human-readable string.
   *
   * @param {VehicleDrivetrainType} drainType The VehicleDrivetrain enum value to map.
   * @returns {string} A string representation of the VehicleDrivetrain type.
   */
  public static mapDrainType(drainType: VehicleDrivetrainType): string {
    switch (drainType) {
      case VehicleDrivetrainType.BEV:
        return 'Battery Electric Vehicle (BEV)';
      case VehicleDrivetrainType.PHEV:
        return 'Plug-in Hybrid Electric Vehicle (PHEV)';
      case VehicleDrivetrainType.HEV:
        return 'Hybrid Electric Vehicle (HEV)';
      case VehicleDrivetrainType.EREV:
        return 'Extended Range Electric Vehicle (EREV)';
      default:
        return 'Unknown Drivetrain Type';
    }
  }

  /**
   * @description Maps a VehicleRegion enum value to a human-readable string.
   *
   * @param {VehicleRegion | undefined} region The VehicleRegion enum value to map.
   * @returns {string} A string representation of the VehicleRegion.
   */
  public static mapVehicleRegion(region: VehicleRegion | undefined): string {
    switch (region) {
      case VehicleRegion.AF:
        return 'Africa';
      case VehicleRegion.AS:
        return 'Asia';
      case VehicleRegion.EU:
        return 'Europe';
      case VehicleRegion.NA:
        return 'North America';
      case VehicleRegion.SA:
        return 'South America';
      case VehicleRegion.OC:
        return 'Oceania';
      default:
        return 'Unknown';
    }
  }

  /**
   * @description Maps a vehicle object to a formatted string representation.
   *
   * @param {IVehicle} vehicle The vehicle object to map.
   * @param {DistanceUnit} distanceUnit The unit of distance to use in the output.
   * @param {number} [indent=0] The number of tabs to indent the output.
   * @returns {string[]} An array of strings representing the vehicle details.
   */
  public static mapVehicleList({
    vehicle,
    distanceUnit,
    indent = 0,
  }: {
    vehicle: VehicleList;
    distanceUnit: DistanceUnit;
    indent?: number;
  }): string[] {
    const name = [vehicle.naming.make, vehicle.naming.model, vehicle.naming.chargetrip_version]
      .filter(Boolean)
      .join(' ');
    const indentTabs = '\t'.repeat(indent);

    return [
      `${indentTabs}- **${name}** (with vehicle ID: ${vehicle.id}) has the following details:`,
      `${indentTabs}\t- **Make**: ${vehicle.naming.make}`,
      `${indentTabs}\t- **Model**: ${vehicle.naming.model}`,
      `${indentTabs}\t- **Version**: ${vehicle.naming.chargetrip_version}`,
      `${indentTabs}\t- **Drivetrain Type**: ${MappingVehicleUtil.mapDrainType(vehicle.drivetrain.type as unknown as VehicleDrivetrainType)}`,
      `${indentTabs}\t- **Connectors**:`,
      ...(vehicle.connectors as VehicleConnector[]).map(
        connector =>
          `${indentTabs}\t\t- ${MappingUtil.mapConnectorType(connector.standard)} of ${connector.power} kWh`,
      ),
      ...(((vehicle.adapters as VehicleConnector[]) || []).length > 0
        ? [
            `${indentTabs}\t- **Adapters**:`,
            ...(vehicle.adapters as VehicleConnector[]).map(
              adapter =>
                `${indentTabs}\t\t- ${MappingUtil.mapConnectorType(adapter.standard)} of ${adapter.power} kWh`,
            ),
          ]
        : []),
      `${indentTabs}\t- **Battery**:`,
      `${indentTabs}\t\t- **Full Capacity**: ${vehicle.battery.full_kwh} kWh`,
      `${indentTabs}\t\t- **Usable Capacity**: ${vehicle.battery.usable_kwh} kWh`,
      `${indentTabs}\t\t- **Type**: ${TextUtil.replaceUnderscoreWithSpace((vehicle.battery?.type || 'Not specified') as string)}`,
      `${indentTabs}\t- **Body**:`,
      `${indentTabs}\t\t- **Seats**: ${vehicle.body?.seats}`,
      `${indentTabs}\t- **Availability Status**: ${TextUtil.replaceUnderscoreWithSpace((vehicle.availability?.status || 'Not specified') as string)}`,
      `${indentTabs}\t- **Range**:`,
      `${indentTabs}\t\t- **Chargetrip Range**:`,
      `${indentTabs}\t\t\t- **Worst**: ${vehicle.range?.chargetrip_range?.worst} ${distanceUnit}`,
      `${indentTabs}\t\t\t- **Best**: ${vehicle.range?.chargetrip_range?.best} ${distanceUnit}`,
      `${indentTabs}\t- **Region**: ${vehicle.region?.map(region => MappingVehicleUtil.mapVehicleRegion(region)).join(', ')}`,
      `${indentTabs}\t- **Purpose**: ${vehicle.purpose || 'Not specified'}`,
      `${indentTabs}\t- **Type**: ${vehicle.type || 'Not specified'}`,
      `${indentTabs}\t- **Media**:`,
      `${indentTabs}\t\t- **Image URL**: ${vehicle.media?.image?.url || 'No image available'}`,
      `${indentTabs}\t\t- **Thumbnail URL**: ${vehicle.media?.image?.thumbnail_url || 'No thumbnail available'}`,
    ];
  }

  /**
   * @description Maps a vehicle object to a formatted string representation with detailed information.
   *
   * @param {IVehicle} vehicle The vehicle object to map.
   * @param {DistanceUnit} distanceUnit The unit of distance to use in the output.
   * @param {MeasurementUnit} measurementUnit The unit of measurement to use in the output.
   * @param {WeightUnit} weightUnit The unit of weight to use in the output.
   * @param {AccelerationUnit} accelerationUnit The unit of acceleration to use in the output.
   * @param {SpeedUnit} speedUnit The unit of speed to use in the output.
   * @param {number} [indent=0] The number of tabs to indent the output.
   * @returns {string[]} An array of strings representing the formatted vehicle information.
   */
  public static mapVehicle({
    vehicle,
    distanceUnit,
    measurementUnit,
    weightUnit,
    accelerationUnit,
    speedUnit,
    indent = 0,
  }: {
    vehicle: Vehicle;
    distanceUnit: DistanceUnit;
    measurementUnit: MeasurementUnit;
    weightUnit: WeightUnit;
    accelerationUnit: AccelerationUnit;
    speedUnit: SpeedUnit;
    indent?: number;
  }): string[] {
    const name = [vehicle.naming.make, vehicle.naming.model, vehicle.naming.chargetrip_version]
      .filter(Boolean)
      .join(' ');
    const indentTabs = '\t'.repeat(indent);

    return [
      //
      `${indentTabs}**${name}** (vehicle ID: _${vehicle.id}_) has the following details:`,
      `${indentTabs}- **Make**: ${vehicle.naming.make}`,
      `${indentTabs}- **Model**: ${vehicle.naming.model}`,
      `${indentTabs}- **Version**: ${vehicle.naming.chargetrip_version}`,
      `${indentTabs}- **Drivetrain Type**: ${MappingVehicleUtil.mapDrainType(vehicle.drivetrain.type as unknown as VehicleDrivetrainType)}`,
      `${indentTabs}- **Connectors**:`,
      ...((vehicle.connectors as VehicleConnector[]) || []).map(
        connector =>
          `${indentTabs}\t- A ${MappingUtil.mapConnectorType(connector.standard)} of ${connector.power} kWh`,
      ),
      ...(((vehicle.adapters as VehicleConnector[]) || []).length > 0
        ? [
            `${indentTabs}- **Adapters**:`,
            ...(vehicle.adapters as VehicleConnector[]).map(
              adapter =>
                `${indentTabs}\t- ${MappingUtil.mapConnectorType(adapter.standard)} of ${adapter.power} kWh`,
            ),
          ]
        : []),
      `${indentTabs}- **Battery**:`,
      `${indentTabs}\t- **Full Capacity**: ${vehicle.battery.full_kwh} kWh`,
      `${indentTabs}\t- **Usable Capacity**: ${vehicle.battery.usable_kwh} kWh`,
      `${indentTabs}\t- **Type**: ${TextUtil.replaceUnderscoreWithSpace((vehicle.battery?.type || 'Not specified') as string)}`,
      `${indentTabs}- **Body**:`,
      `${indentTabs}\t- **Seats**: ${vehicle.body?.seats || 'Not specified'}`,
      `${indentTabs}\t- **Width**: ${vehicle.body?.width || ''} ${measurementUnit}`,
      `${indentTabs}\t- **Height**: ${vehicle.body?.height || ''} ${measurementUnit}`,
      `${indentTabs}\t- **Weight**: `,
      `${indentTabs}\t\t- **Nominal** - ${vehicle.body?.weight?.nominal || ''} ${weightUnit}`,
      ...(vehicle.body?.weight?.minimum
        ? [`${indentTabs}\t\t- **Minimum** - ${vehicle.body.weight.minimum} ${weightUnit}`]
        : []),
      ...(vehicle.body?.weight?.maximal
        ? [`${indentTabs}\t\t- **Maximal** - ${vehicle.body.weight.maximal} ${weightUnit}`]
        : []),
      `${indentTabs}- **Availability Status**: ${TextUtil.replaceUnderscoreWithSpace((vehicle.availability?.status || 'Not specified') as string)}`,
      `${indentTabs}- **Performance**:`,
      `${indentTabs}\t- **Acceleration**: ${vehicle.performance?.acceleration || ''} ${TextUtil.replaceUnderscoreWithSpace(accelerationUnit)}`,
      `${indentTabs}\t- **Top Speed**: ${vehicle.performance?.top_speed || ''} ${TextUtil.replaceUnderscoreWithSpace(speedUnit)}`,
      `${indentTabs}- **Range**:`,
      `${indentTabs}\t- **Provider Range**: ${vehicle.range?.provider || ''} ${distanceUnit}`,
      `${indentTabs}\t- **Worst Range**:`,
      `${indentTabs}\t\t- **Highway**: ${vehicle.range?.worst?.highway || ''} ${distanceUnit}`,
      `${indentTabs}\t\t- **City**: ${vehicle.range?.worst?.city || ''} ${distanceUnit}`,
      `${indentTabs}\t\t- **Combined**: ${vehicle.range?.worst?.combined || ''} ${distanceUnit}`,
      `${indentTabs}\t- **Best Range**:`,
      `${indentTabs}\t\t- **Highway**: ${vehicle.range?.best?.highway || ''} ${distanceUnit}`,
      `${indentTabs}\t\t- **City**: ${vehicle.range?.best?.city || ''} ${distanceUnit}`,
      `${indentTabs}\t\t- **Combined**: ${vehicle.range?.best?.combined || ''} ${distanceUnit}`,
      `${indentTabs}\t- **Chargetrip Range**:`,
      `${indentTabs}\t\t- **Worst**: ${vehicle.range?.chargetrip_range?.worst || ''} ${distanceUnit}`,
      `${indentTabs}\t\t- **Best**: ${vehicle.range?.chargetrip_range?.best || ''} ${distanceUnit}`,
      `${indentTabs}- **Routing**:`,
      `${indentTabs}\t- **Fast Charging Support**: ${vehicle.routing?.fast_charging_support ? 'Yes' : 'No'}`,
      ...((vehicle.connect?.providers || []).length > 0
        ? [
            `${indentTabs}- **Connect Providers**:`,
            ...(vehicle.connect.providers as ConnectProvider[]).map(
              provider => `${indentTabs}\t- ${provider}`,
            ),
          ]
        : []),
      `${indentTabs}- **Region**: ${vehicle.region.map(region => MappingVehicleUtil.mapVehicleRegion(region)).join(', ')}`,
      `${indentTabs}- **Purpose**: ${vehicle.purpose || 'Not specified'}`,
      `${indentTabs}- **Type**: ${vehicle.type || 'Not specified'}`,
      `${indentTabs}- **Heat Pump**: ${vehicle.heat_pump?.is_available ? 'Available' : 'Not available'}${
        vehicle.heat_pump?.is_standard_equipment ? ' (Standard Equipment)' : ''
      }`,
      `${indentTabs}- **Media**:`,
      `${indentTabs}\t- **Image URL**: ${vehicle.media?.image?.url || 'No image available'}`,
      `${indentTabs}\t- **Thumbnail URL**: ${vehicle.media?.image?.thumbnail_url || 'No thumbnail available'}`,
    ];
  }
}
