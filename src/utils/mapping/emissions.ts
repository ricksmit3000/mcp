import { EmissionUnit } from '@chargetrip/types';
import { EmissionsByIdResponse } from '../../interfaces';

export class MappingEmissionsUtil {
  /**
   * @description Maps the emissions data for a specific route.
   *
   * @param {string} routeId - The unique identifier of the route.
   * @param {string} routeDetailsId - The unique identifier of the route details.
   * @param {EmissionsByIdResponse} emissions - The emissions data to map.
   * @param {EmissionUnit} emissionUnit - The unit of measurement for emissions.
   * @param {number} [indent=0] - The number of tabs to indent the output.
   * @returns An array of strings representing the mapped emissions.
   */
  public static mapEmissions({
    routeId,
    routeDetailsId,
    emissions,
    emissionUnit,
    indent = 0,
  }: {
    routeId: string;
    routeDetailsId: string;
    emissions: EmissionsByIdResponse;
    emissionUnit: EmissionUnit;
    indent?: number;
  }): string[] {
    const intentTabs = '\t'.repeat(indent);

    return [
      `${intentTabs}Emissions for route with ID **${routeId}** (details ID ${routeDetailsId}) has the following details:`,
      `${intentTabs}- **CO2e Saved**: ${emissions.co2e_saved} ${emissionUnit}`,
      `${intentTabs}- **Gasoline Vehicle Emissions**:`,
      `${intentTabs}\t- Total: ${emissions.gasoline_vehicle.total} ${emissionUnit}`,
      `${intentTabs}\t- ISO 14083: ${emissions.gasoline_vehicle.iso_14083_2023} ${emissionUnit}`,
      `${intentTabs}- **Diesel Vehicle Emissions**:`,
      `${intentTabs}\t- Total: ${emissions.diesel_vehicle.total} ${emissionUnit}`,
      `${intentTabs}\t- ISO 14083: ${emissions.diesel_vehicle.iso_14083_2023} ${emissionUnit}`,
      `${intentTabs}- **Route Vehicle Emissions**:`,
      `${intentTabs}\t- Total: ${emissions.route_vehicle.total} ${emissionUnit}`,
      `${intentTabs}\t- ISO 14083: ${emissions.route_vehicle.iso_14083_2023} ${emissionUnit}`,
    ];
  }
}
