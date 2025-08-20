/* istanbul ignore file */

export const emissionsQuery = `query EmissionsById(
  $routeId: ID!
  $routeDetailsId: ID!
  $emissionUnit: EmissionUnit
) {
  item: getRouteEmissions(route_id: $routeId route_details_id: $routeDetailsId) {
    co2e_saved(unit: $emissionUnit)
    gasoline_vehicle: internal_combustion_vehicle(fuel_type: gasoline) {
      total(unit: $emissionUnit)
      iso_14083_2023(unit: $emissionUnit)
    }
    diesel_vehicle: internal_combustion_vehicle(fuel_type: diesel) {
      total(unit: $emissionUnit)
      iso_14083_2023(unit: $emissionUnit)
    }
    route_vehicle {
      total(unit: $emissionUnit)
      iso_14083_2023(unit: $emissionUnit)
    }
  }
}`;
