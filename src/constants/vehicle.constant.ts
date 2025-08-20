/* istanbul ignore file */

export const vehicleListQuery = `query VehicleList(
  $size: Int
  $page: Int
  $search: String
  $country: CountryCodeAlpha2
  $filter:VehicleListFilter
  $distanceUnit: DistanceUnit
) {
  list: vehicleList(
    country: $country
    search: $search
    size: $size
    page: $page
    filter: $filter
  ) {
    id
    naming {
      make
      model
      chargetrip_version
    }
    drivetrain {
      type
    }
    connectors {
      standard
      power
    }
    adapters {
      standard
      power
    }
    battery {
      full_kwh
      usable_kwh
      type
    }
    body {
      seats
    }
    availability {
      status
    }
    range {
      chargetrip_range {
        worst(unit: $distanceUnit)
        best(unit: $distanceUnit)
      }
    }
    media {
      image {
        url
        thumbnail_url
      }
    }
    routing {
      fast_charging_support
    }
    connect {
      providers
    }
    region
    purpose
    type
  }
}`;

export const vehicleQuery = `query VehicleById(
  $id:ID! 
  $country: CountryCodeAlpha2 
  $distanceUnit: DistanceUnit 
  $measurementUnit: MeasurementUnit 
  $weightUnit: WeightUnit
  $accelerationUnit: AccelerationUnit
  $speedUnit: SpeedUnit
) {
  item: vehicle(
    id: $id
    country: $country
  ) {
    id
    naming {
      make
      model
      chargetrip_version
    }
    drivetrain {
      type
    }
    connectors {
      standard
      power
    }
    adapters {
      standard
      power
    }    
    battery {
      full_kwh
      usable_kwh
      type
    }
    body {
      seats
      width(unit: $measurementUnit)
      height(unit: $measurementUnit)
      weight {
        minimum(unit: $weightUnit)
        nominal(unit: $weightUnit)
        maximal(unit: $weightUnit)
      }
    }
    availability {
      status
    }
    performance {
      acceleration(unit: $accelerationUnit)
      top_speed(unit: $speedUnit)
    }
    range {
      provider(unit: $distanceUnit)
      provider_is_estimated
      worst {
        highway(unit: $distanceUnit)
        city(unit: $distanceUnit)
        combined(unit: $distanceUnit)
      }
      best {
        highway(unit: $distanceUnit)
        city(unit: $distanceUnit)
        combined(unit: $distanceUnit)
      }
      chargetrip_range {
        worst(unit: $distanceUnit)
        best(unit: $distanceUnit)
      }
    }
    routing {
      fast_charging_support
    }
    connect {
      providers
    }
    region
    purpose
    type
    heat_pump {
      is_available
      is_standard_equipment
    }
    media {
      image {
        url
        thumbnail_url
      }
    }
  }
}`;
