export interface EmissionsByIdResponse {
  co2e_saved: number;
  gasoline_vehicle: {
    total: number;
    iso_14083_2023: number;
  };
  diesel_vehicle: {
    total: number;
    iso_14083_2023: number;
  };
  route_vehicle: {
    total: number;
    iso_14083_2023: number;
  };
}
