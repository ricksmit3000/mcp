/* istanbul ignore file */

export const stationAroundQuery = `query StationAround(
  $size: Int
  $page: Int
  $search: String
	$filter: StationAroundFilter 
) {
  list: stationAround(
    size: $size
    page: $page
    search: $search
    filter: $filter
  ) {
    id
    name
    country_code
    party_id
    location {
      type
      coordinates
    }
    speed
    operator {
      id
      name
    }
  }
}`;

export const stationListQuery = `query StationList(
  $size: Int
  $page: Int
  $search: String
	$filter: StationListFilter 
) {
  list: stationList(
    size: $size
    page: $page
    search: $search
    filter: $filter
  ) {
    id
    name
    country_code
    party_id
    location {
      type
      coordinates
    }
    speed
    operator {
      id
      name
    }
  }
}`;

export const stationQuery = `query StationById(
  $id:ID! 
  $evse_id: String
  $dimensionUnit: DimensionUnit
  $weightUnit: WeightUnit
) {
  item: station(
    id: $id
    evse_id: $evse_id
  ) {
    access_type
    address
    adhoc_authorisation_payment_method
    amenities
    charging_behaviour {
      code
      description
    }
    charging_when_closed
    city
    coordinates {
      latitude
      longitude
    }
    country
    country_code
    elevation
    energy_mix {
      energy_product_name
      energy_sources {
        percentage
        source
      }
      environ_impact {
        amount
        category
      }
      is_green_energy
      supplier_name
    }
    entrance_for_navigation {
      latitude
      longitude
      name {
        language
        text
      }
    }
    evses {
      capabilities
      connectors {
        format
        id
        last_updated
        max_amperage
        max_electric_power
        max_voltage
        power
        power_type
        prices {
          elements {
            components {
              price_excl_vat
              step_size
              type
              vat
            }
            restrictions {
              day_of_week
              emsp_contract_date {
                from
                name
                to
              }
              end_date
              end_time
              maximum_current
              maximum_duration
              maximum_kwh
              maximum_power
              maximum_price
              minimum_current
              minimum_duration
              minimum_kwh
              minimum_power
              minimum_price
              overstay_battery_percentage {
                maximum
                minimum
                unit
              }
              overstay_time {
                maximum
                minimum
                unit
              }
              reservation
              start_date
              start_time
            }
          }
          external_id
          last_updated
          partner
          partner_id
          product {
            currency
            description
            name
            subscription_fee_excl_vat
            subscription_type
            type
          }
        }
        standard
        tariff {
          country_code
          currency
          elements {
            price_components {
              price
              step_size
              type
              vat
            }
            restrictions {
              day_of_week
              end_date
              end_time
              max_current
              max_duration
              max_kwh
              max_power
              min_current
              min_duration
              min_kwh
              min_power
              reservation
              start_date
              start_time
            }
          }
          end_date_time
          energy_mix {
            energy_product_name
            energy_sources {
              percentage
              source
            }
            environ_impact {
              amount
              category
            }
            is_green_energy
            supplier_name
          }
          id
          last_updated
          max_price {
            excl_vat
            incl_vat
          }
          min_price {
            excl_vat
            incl_vat
          }
          party_id
          start_date_time
          tariff_alt_text {
            language
            text
          }
          tariff_alt_url
          type
        }
        terms_and_conditions
      }
      coordinates {
        latitude
        longitude
      }
      cpo_external_id
      evse_id
      floor_level
      images {
        category
        height
        thumbnail
        type
        url
        width
      }
      last_updated
      parking_cost
      parking_restrictions
      physical_reference
      status
      status_schedule {
        period_begin
        period_end
        status
      }
      uid
    }
    external_id
    facilities
    heavy_vehicles_properties {
      allows_dangerous_goods
      allows_overnight_parking
      allows_rigid_vehicles
      facilities
      is_dedicated
      is_drive_through
      is_trailer_accessible
    }
    heavy_vehicles_restrictions {
      allowed_types_EU
      height(unit: $dimensionUnit)
      length(unit: $dimensionUnit)
      mass(unit: $weightUnit)
      width(unit: $dimensionUnit)
    }
    id
    images {
      category
      height
      thumbnail
      type
      url
      width
    }
    last_updated
    location {
      coordinates
      type
    }
    location_category
    name
    opening_times {
      exceptional_closings {
        period_begin
        period_end
      }
      exceptional_openings {
        period_begin
        period_end
      }
      regular_hours {
        period_begin
        period_end
        weekday
      }
      twentyfourseven
    }
    operator {
      id
      name
    }
    owner {
      id
      name
    }
    parking_type
    party_id
    physical_address {
      city
      continent
      country
      county
      formatted_address
      municipality
      number
      postal_code
      state_province
      street
    }
    postal_code
    power
    predicted_occupancy {
      occupancy
      period_begin
      period_end
      weekday
    }
    realtime
    related_locations {
      latitude
      longitude
      name {
        language
        text
      }
    }
    reliability_score
    roaming {
      android_app_link
      card
      ema_id
      emsp
      ios_app_link
      partner_id
    }
    speed
    state
    status
    suboperator {
      id
      name
    }
    support_phone_number
    time_zone
    vehicle_restrictions {
      height(unit: $dimensionUnit)
      length(unit: $dimensionUnit)
      mass(unit: $weightUnit)
      width(unit: $dimensionUnit)
    }
  }
}`;
