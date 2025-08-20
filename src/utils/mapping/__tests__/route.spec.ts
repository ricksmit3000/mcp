import {
  AuxiliaryConsumptionUnit,
  ChargeMode,
  ChargerStatus,
  DistanceUnit,
  FeatureType,
  HeatPumpMode,
  PointType,
  PressureUnit,
  RouteDetails,
  RouteDetailsLegType,
  RouteDetailsTag,
  RouteResponse,
  RouteSeason,
  RouteStatus,
  StateOfChargeUnit,
  StationSpeedType,
  TelemetryInputSource,
  TemperatureUnit,
  WeightUnit,
} from '@chargetrip/types';
import { MappingRouteUtil } from '../route';

describe('MappingRouteUtil', () => {
  describe('mapRoute', () => {
    const mockRouteDetails: RouteDetails = {
      id: 'rd1',
      charges: 2,
      consumption: 15,
      distance: 120,
      durations: {
        total: 3600,
        driving: 3000,
        charging: 600,
        ferry: 100,
        stopover: 50,
      },
      elevation: {
        up: 100,
        down: 80,
        maximum: 200,
        minimum: 50,
      },
      legs: [
        {
          type: RouteDetailsLegType.STATION,
          consumption: 10,
          distance: 60,
          durations: {
            total: 1800,
            driving: 1500,
            charging: 300,
            ferry: 50,
            stopover: 25,
          },
          tags: [RouteDetailsTag.ROAD, RouteDetailsTag.CROSSBORDER],
          station: {
            station_id: 'st1',
            evse_id: 'evse1',
            connector_id: 'conn1',
          },
          range_after_charge: 80,
          range_at_origin: 90,
          range_at_destination: 70,
          origin: {
            properties: {
              name: 'OriginA',
              temperature: 20,
              air_pressure: 101325,
              solar_irradiance: 500,
              total_cargo_weight: 100,
              total_occupant_weight: 300,
            },
            geometry: {
              type: PointType.POINT,
              coordinates: [1, 2],
            },
            type: FeatureType.FEATURE,
          },
          destination: {
            properties: {
              name: 'DestA',
              temperature: 22,
              air_pressure: 101300,
              solar_irradiance: 600,
              total_cargo_weight: 120,
              total_occupant_weight: 320,
            },
            geometry: {
              type: PointType.POINT,
              coordinates: [3, 4],
            },
            type: FeatureType.FEATURE,
          },
          maneuvers: [],
          polyline: '',
          sections: [],
        },
      ],
      range_at_origin: 100,
      range_at_destination: 60,
      path_plot: [],
      polyline: '',
      tags: [RouteDetailsTag.ROAD],
      alternative_stations: [
        {
          location: { type: PointType.POINT, coordinates: [5, 6] },
          speed: StationSpeedType.FAST,
          status: ChargerStatus.FREE,
          id: '',
        },
      ],
    };

    const mockRoute: RouteResponse = {
      id: 'route1',
      status: RouteStatus.DONE,
      recommended: mockRouteDetails,
      meta: { app_id: '', created_at: '', updated_at: '' },
      request_input: {
        departure_time: '',
        origin: {
          type: FeatureType.FEATURE,
          geometry: { type: PointType.POINT, coordinates: [] },
          properties: {},
        },
        destination: {
          type: FeatureType.FEATURE,
          geometry: { type: PointType.POINT, coordinates: [] },
          properties: {},
        },
        season: RouteSeason.CURRENT,
        vehicle: {
          id: 'vehicle-id',
          auxiliary_consumption: {
            type: AuxiliaryConsumptionUnit.KILOWATT_HOUR,
            value: 0.35,
            source: TelemetryInputSource.MANUAL,
          },
          battery: {
            capacity: {
              source: TelemetryInputSource.MANUAL,
              type: StateOfChargeUnit.PERCENTAGE,
              value: 100,
            },
            state_of_charge: {
              source: TelemetryInputSource.MANUAL,
              type: StateOfChargeUnit.PERCENTAGE,
              value: 80,
            },
            final_state_of_charge: {
              source: TelemetryInputSource.MANUAL,
              type: StateOfChargeUnit.PERCENTAGE,
              value: 10,
            },
          },
          cabin: {
            desired_temperature: {
              type: TemperatureUnit.CELSIUS,
              value: 20,
            },
            is_preconditioned: true,
          },
          charging: {
            adapters: [],
            connectors: [],
            minimum_power: 43,
            mode: ChargeMode.ALWAYS_TO_MAX_CHARGE,
            risk_margin: 10,
          },
          climate: true,
          heat_pump: HeatPumpMode.DEFAULT,
          tire_pressure: {
            source: TelemetryInputSource.MANUAL,
            type: PressureUnit.BAR,
            value: [2.6],
          },
        },
      },
    };

    it('should map a route response to formatted string array', () => {
      const result = MappingRouteUtil.mapRoute({
        route: mockRoute,
        distanceUnit: DistanceUnit.KILOMETER,
        stateOfChargeUnit: StateOfChargeUnit.PERCENTAGE,
        weightUnit: WeightUnit.KILOGRAM,
        temperatureUnit: TemperatureUnit.CELSIUS,
      });

      expect(result).toEqual([
        'Route with ID **route1** has the following details:',
        '\t- **Status**: done',
        '\t- **Recommended Alternative**:',
        '\t\t- **ID**: rd1',
        '\t\t- **Number of charging stop**: 2',
        '\t\t- **Energy consumption**: 15 kW',
        '\t\t- **Distance**: 120 kilometer',
        '\t\t- **Duration**:',
        '\t\t\t- **Total duration of the trip**: 3600 seconds',
        '\t\t\t- **While driving**: 3000 seconds',
        '\t\t\t- **While charging**: 600 seconds',
        '\t\t\t- **Spent on ferries**: 100 seconds',
        '\t\t\t- **Spent on planned stops**: 50 seconds',
        '\t\t- **Elevation**:',
        '\t\t\t- **Going up**: 100 kilometer',
        '\t\t\t- **Doing down**: 80 kilometer',
        '\t\t\t- **Maximum elevation height**: 200 kilometer',
        '\t\t\t- **Minimum elevation height**: 50 kilometer',
        '\t\t- **Legs**:',
        '\t\t\t- Leg from OriginA [1,2] to DestA [3, 4]:\n\t\t\t\t- **Type of the leg**: station\n\t\t\t\t- **Energy consumption**: 10 kWh\n\t\t\t\t- **Distance**: 60 kilometer\n\t\t\t\t- **Duration**:\n\t\t\t\t\t- **Total duration of the trip**: 1800 seconds\n\t\t\t\t\t- **While driving**: 1500 seconds\n\t\t\t\t\t- **While charging**: 300 seconds\n\t\t\t\t\t- **Spent on the ferries**: 50 seconds\n\t\t\t\t\t- **Spend on planned stops**: 25 seconds\n\t\t\t\t- **Tags**: road, crossborder\n\t\t\t\t- **Station**:\n\t\t\t\t\t- **Station ID**: st1\n\t\t\t\t\t- **EVSE ID**: evse1\n\t\t\t\t\t- **Connector ID**: conn1\n\t\t\t\t- **Range after charge at the end of the leg**: 80 percentage\n\t\t\t\t- **Range at Origin**: 90 percentage\n\t\t\t\t- **Range at Destination**: 70 percentage\n\t\t\t\t- **Origin**:\n\t\t\t\t\t- **Name**: OriginA\n\t\t\t\t\t- **Coordinates**: [1, 2]\n\t\t\t\t\t- **Temperature**: 20 Celsius\n\t\t\t\t\t- **Air pressure**: 101325 Pa\n\t\t\t\t\t- **Solar irradiance**: 500\n\t\t\t\t\t- **Total Cargo Weight**: 100 kilogram\n\t\t\t\t\t- **Total Occupant Weight**: 300 kilogram\n\t\t\t\t- **Destination**:\n\t\t\t\t\t- **Name**: DestA\n\t\t\t\t\t- **Coordinates**: [3, 4]\n\t\t\t\t\t- **Temperature**: 22 Celsius\n\t\t\t\t\t- **Air pressure**: 101300 Pa\n\t\t\t\t\t- **Solar irradiance**: 600\n\t\t\t\t\t- **Total Cargo Weight**: 120 kilogram\n\t\t\t\t\t- **Total Occupant Weight**: 320 kilogram',
        '\t\t- **Range at Origin**: 100 percentage',
        '\t\t- **Range at Destination**: 60 percentage',
        '\t\t- **Tags**: road',
        '\t\t- **Alternative Stations**:',
        '\t\t\t- Station at [5, 6] with speed fast and status free',
      ]);
    });

    it('should handle missing recommended routeDetails gracefully', () => {
      const route: RouteResponse = {
        id: 'route2',
        status: RouteStatus.NOT_FOUND,
        recommended: undefined as any,
        meta: {
          app_id: '',
          created_at: '',
          updated_at: '',
        },
        request_input: {
          departure_time: '',
          origin: {
            type: FeatureType.FEATURE,
            geometry: { type: PointType.POINT, coordinates: [] },
            properties: {},
          },
          destination: {
            type: FeatureType.FEATURE,
            geometry: { type: PointType.POINT, coordinates: [] },
            properties: {},
          },
          season: RouteSeason.CURRENT,
          vehicle: {
            id: 'vehicle-id',
            auxiliary_consumption: {
              type: AuxiliaryConsumptionUnit.KILOWATT_HOUR,
              value: 0.35,
              source: TelemetryInputSource.MANUAL,
            },
            battery: {
              capacity: {
                source: TelemetryInputSource.MANUAL,
                type: StateOfChargeUnit.PERCENTAGE,
                value: 100,
              },
              state_of_charge: {
                source: TelemetryInputSource.MANUAL,
                type: StateOfChargeUnit.PERCENTAGE,
                value: 80,
              },
              final_state_of_charge: {
                source: TelemetryInputSource.MANUAL,
                type: StateOfChargeUnit.PERCENTAGE,
                value: 10,
              },
            },
            cabin: {
              desired_temperature: {
                type: TemperatureUnit.CELSIUS,
                value: 20,
              },
              is_preconditioned: true,
            },
            charging: {
              adapters: [],
              connectors: [],
              minimum_power: 43,
              mode: ChargeMode.ALWAYS_TO_MAX_CHARGE,
              risk_margin: 10,
            },
            climate: true,
            heat_pump: HeatPumpMode.DEFAULT,
            tire_pressure: {
              source: TelemetryInputSource.MANUAL,
              type: PressureUnit.BAR,
              value: [2.6],
            },
          },
        },
      };

      const result = MappingRouteUtil.mapRoute({
        route,
        distanceUnit: DistanceUnit.MILE,
        stateOfChargeUnit: StateOfChargeUnit.KILOWATT_HOUR,
        weightUnit: WeightUnit.POUND,
        temperatureUnit: TemperatureUnit.FAHRENHEIT,
        indent: 1,
      });

      expect(result).toEqual([
        '\tRoute with ID **route2** has the following details:',
        '\t\t- **Status**: not_found',
      ]);
    });

    it('should apply indentation correctly', () => {
      const result = MappingRouteUtil.mapRoute({
        route: mockRoute,
        distanceUnit: DistanceUnit.KILOMETER,
        stateOfChargeUnit: StateOfChargeUnit.PERCENTAGE,
        weightUnit: WeightUnit.KILOGRAM,
        temperatureUnit: TemperatureUnit.CELSIUS,
        indent: 2,
      });

      expect(result).toEqual([
        '\t\tRoute with ID **route1** has the following details:',
        '\t\t\t- **Status**: done',
        '\t\t\t- **Recommended Alternative**:',
        '\t\t\t\t- **ID**: rd1',
        '\t\t\t\t- **Number of charging stop**: 2',
        '\t\t\t\t- **Energy consumption**: 15 kW',
        '\t\t\t\t- **Distance**: 120 kilometer',
        '\t\t\t\t- **Duration**:',
        '\t\t\t\t\t- **Total duration of the trip**: 3600 seconds',
        '\t\t\t\t\t- **While driving**: 3000 seconds',
        '\t\t\t\t\t- **While charging**: 600 seconds',
        '\t\t\t\t\t- **Spent on ferries**: 100 seconds',
        '\t\t\t\t\t- **Spent on planned stops**: 50 seconds',
        '\t\t\t\t- **Elevation**:',
        '\t\t\t\t\t- **Going up**: 100 kilometer',
        '\t\t\t\t\t- **Doing down**: 80 kilometer',
        '\t\t\t\t\t- **Maximum elevation height**: 200 kilometer',
        '\t\t\t\t\t- **Minimum elevation height**: 50 kilometer',
        '\t\t\t\t- **Legs**:',
        '\t\t\t\t\t- Leg from OriginA [1,2] to DestA [3, 4]:\n\t\t\t\t\t\t- **Type of the leg**: station\n\t\t\t\t\t\t- **Energy consumption**: 10 kWh\n\t\t\t\t\t\t- **Distance**: 60 kilometer\n\t\t\t\t\t\t- **Duration**:\n\t\t\t\t\t\t\t- **Total duration of the trip**: 1800 seconds\n\t\t\t\t\t\t\t- **While driving**: 1500 seconds\n\t\t\t\t\t\t\t- **While charging**: 300 seconds\n\t\t\t\t\t\t\t- **Spent on the ferries**: 50 seconds\n\t\t\t\t\t\t\t- **Spend on planned stops**: 25 seconds\n\t\t\t\t\t\t- **Tags**: road, crossborder\n\t\t\t\t\t\t- **Station**:\n\t\t\t\t\t\t\t- **Station ID**: st1\n\t\t\t\t\t\t\t- **EVSE ID**: evse1\n\t\t\t\t\t\t\t- **Connector ID**: conn1\n\t\t\t\t\t\t- **Range after charge at the end of the leg**: 80 percentage\n\t\t\t\t\t\t- **Range at Origin**: 90 percentage\n\t\t\t\t\t\t- **Range at Destination**: 70 percentage\n\t\t\t\t\t\t- **Origin**:\n\t\t\t\t\t\t\t- **Name**: OriginA\n\t\t\t\t\t\t\t- **Coordinates**: [1, 2]\n\t\t\t\t\t\t\t- **Temperature**: 20 Celsius\n\t\t\t\t\t\t\t- **Air pressure**: 101325 Pa\n\t\t\t\t\t\t\t- **Solar irradiance**: 500\n\t\t\t\t\t\t\t- **Total Cargo Weight**: 100 kilogram\n\t\t\t\t\t\t\t- **Total Occupant Weight**: 300 kilogram\n\t\t\t\t\t\t- **Destination**:\n\t\t\t\t\t\t\t- **Name**: DestA\n\t\t\t\t\t\t\t- **Coordinates**: [3, 4]\n\t\t\t\t\t\t\t- **Temperature**: 22 Celsius\n\t\t\t\t\t\t\t- **Air pressure**: 101300 Pa\n\t\t\t\t\t\t\t- **Solar irradiance**: 600\n\t\t\t\t\t\t\t- **Total Cargo Weight**: 120 kilogram\n\t\t\t\t\t\t\t- **Total Occupant Weight**: 320 kilogram',
        '\t\t\t\t- **Range at Origin**: 100 percentage',
        '\t\t\t\t- **Range at Destination**: 60 percentage',
        '\t\t\t\t- **Tags**: road',
        '\t\t\t\t- **Alternative Stations**:',
        '\t\t\t\t\t- Station at [5, 6] with speed fast and status free',
      ]);
    });
  });

  describe('mapRouteDetails', () => {
    it('should map routeDetails to formatted string array', () => {
      const result = MappingRouteUtil.mapRouteDetails({
        title: 'Test Route',
        routeDetails: {
          id: 'rd2',
          charges: 1,
          consumption: 20,
          distance: 200,
          durations: {
            total: 4000,
            driving: 3500,
            charging: 500,
            ferry: 0,
            stopover: 0,
          },
          elevation: {
            up: 150,
            down: 120,
            maximum: 250,
            minimum: 70,
          },
          range_at_origin: 110,
          range_at_destination: 80,
          tags: [RouteDetailsTag.ROAD],
          alternative_stations: [],
          legs: [],
          path_plot: [],
          polyline: '',
          savings: { average_energy_price: 0, average_gas_price: 0, money: 0 },
        },
        distanceUnit: DistanceUnit.KILOMETER,
        stateOfChargeUnit: StateOfChargeUnit.PERCENTAGE,
        weightUnit: WeightUnit.KILOGRAM,
        temperatureUnit: TemperatureUnit.CELSIUS,
      });

      expect(result).toEqual([
        '- **Test Route**:',
        '\t- **ID**: rd2',
        '\t- **Number of charging stop**: 1',
        '\t- **Energy consumption**: 20 kW',
        '\t- **Distance**: 200 kilometer',
        '\t- **Duration**:',
        '\t\t- **Total duration of the trip**: 4000 seconds',
        '\t\t- **While driving**: 3500 seconds',
        '\t\t- **While charging**: 500 seconds',
        '\t- **Elevation**:',
        '\t\t- **Going up**: 150 kilometer',
        '\t\t- **Doing down**: 120 kilometer',
        '\t\t- **Maximum elevation height**: 250 kilometer',
        '\t\t- **Minimum elevation height**: 70 kilometer',
        '\t- **Legs**:',
        '\t- **Range at Origin**: 110 percentage',
        '\t- **Range at Destination**: 80 percentage',
        '\t- **Tags**: road',
      ]);
    });

    it('should handle missing routeDetails gracefully', () => {
      const result = MappingRouteUtil.mapRouteDetails({
        title: 'Missing Route',
        routeDetails: undefined as any,
        distanceUnit: DistanceUnit.KILOMETER,
        stateOfChargeUnit: StateOfChargeUnit.PERCENTAGE,
        weightUnit: WeightUnit.KILOGRAM,
        temperatureUnit: TemperatureUnit.CELSIUS,
      });

      expect(result).toEqual([]);
    });

    it('should handle legs with missing properties', () => {
      const routeDetails: RouteDetails = {
        id: 'rd3',
        legs: [
          {
            type: 'charge',
            origin: { geometry: { coordinates: [] }, properties: {} },
            destination: { geometry: { coordinates: [] }, properties: {} },
          },
        ],
        range_at_origin: 50,
        range_at_destination: 40,
      } as any;

      const result = MappingRouteUtil.mapRouteDetails({
        title: 'Legs Test',
        routeDetails,
        distanceUnit: DistanceUnit.MILE,
        stateOfChargeUnit: StateOfChargeUnit.KILOWATT_HOUR,
        weightUnit: WeightUnit.POUND,
        temperatureUnit: TemperatureUnit.FAHRENHEIT,
      });

      expect(result).toEqual([
        '- **Legs Test**:',
        '\t- **ID**: rd3',
        '\t- **Number of charging stop**: ',
        '\t- **Energy consumption**:  kW',
        '\t- **Distance**:  mile',
        '\t- **Duration**:',
        '\t\t- **Total duration of the trip**:  seconds',
        '\t\t- **While driving**:  seconds',
        '\t\t- **While charging**:  seconds',
        '\t- **Elevation**:',
        '\t\t- **Going up**:  mile',
        '\t\t- **Doing down**:  mile',
        '\t\t- **Maximum elevation height**:  mile',
        '\t\t- **Minimum elevation height**:  mile',
        '\t- **Legs**:',
        '\t\t- Leg from undefined [] to undefined []:\n\t\t\t- **Type of the leg**: charge\n\t\t\t- **Energy consumption**:  kWh\n\t\t\t- **Distance**:  mile\n\t\t\t- **Duration**:\n\t\t\t\t- **Total duration of the trip**:  seconds\n\t\t\t\t- **While driving**:  seconds\n\t\t\t\t- **While charging**:  seconds\n\t\t\t- **Tags**: None\n\t\t\t- **Range at Origin**:  kilowatt_hour\n\t\t\t- **Range at Destination**:  kilowatt_hour\n\t\t\t- **Origin**:\n\t\t\t\t- **Name**: Not specified\n\t\t\t\t- **Coordinates**: []\n\t\t\t\t- **Temperature**: Not specified Fahrenheit\n\t\t\t\t- **Air pressure**: Not specified Pa\n\t\t\t\t- **Solar irradiance**: Not specified\n\t\t\t\t- **Total Cargo Weight**: 0 pound\n\t\t\t\t- **Total Occupant Weight**: 0 pound\n\t\t\t- **Destination**:\n\t\t\t\t- **Name**: Not specified\n\t\t\t\t- **Coordinates**: []\n\t\t\t\t- **Temperature**: Not specified Fahrenheit\n\t\t\t\t- **Air pressure**: Not specified Pa\n\t\t\t\t- **Solar irradiance**: Not specified\n\t\t\t\t- **Total Cargo Weight**: 0 pound\n\t\t\t\t- **Total Occupant Weight**: 0 pound',
        '\t- **Range at Origin**: 50 kilowatt_hour',
        '\t- **Range at Destination**: 40 kilowatt_hour',
        '\t- **Tags**: None',
      ]);
    });

    it('should include alternative stations if present', () => {
      const routeDetails: RouteDetails = {
        id: 'rd4',
        legs: [],
        range_at_origin: 70,
        range_at_destination: 60,
        alternative_stations: [
          {
            location: { coordinates: [10, 20] },
            speed: 100,
            status: 'busy',
          },
        ],
      } as any;

      const result = MappingRouteUtil.mapRouteDetails({
        title: 'Alt Stations',
        routeDetails,
        distanceUnit: DistanceUnit.KILOMETER,
        stateOfChargeUnit: StateOfChargeUnit.PERCENTAGE,
        weightUnit: WeightUnit.KILOGRAM,
        temperatureUnit: TemperatureUnit.CELSIUS,
      });

      expect(result).toEqual([
        '- **Alt Stations**:',
        '\t- **ID**: rd4',
        '\t- **Number of charging stop**: ',
        '\t- **Energy consumption**:  kW',
        '\t- **Distance**:  kilometer',
        '\t- **Duration**:',
        '\t\t- **Total duration of the trip**:  seconds',
        '\t\t- **While driving**:  seconds',
        '\t\t- **While charging**:  seconds',
        '\t- **Elevation**:',
        '\t\t- **Going up**:  kilometer',
        '\t\t- **Doing down**:  kilometer',
        '\t\t- **Maximum elevation height**:  kilometer',
        '\t\t- **Minimum elevation height**:  kilometer',
        '\t- **Legs**:',
        '\t- **Range at Origin**: 70 percentage',
        '\t- **Range at Destination**: 60 percentage',
        '\t- **Tags**: None',
        '\t- **Alternative Stations**:',
        '\t\t- Station at [10, 20] with speed 100 and status busy',
      ]);
    });

    it('should apply indentation correctly', () => {
      const routeDetails: RouteDetails = {
        id: 'rd5',
        legs: [],
        range_at_origin: 80,
        range_at_destination: 70,
      } as any;

      const result = MappingRouteUtil.mapRouteDetails({
        title: 'Indented Route',
        routeDetails,
        distanceUnit: DistanceUnit.KILOMETER,
        stateOfChargeUnit: StateOfChargeUnit.PERCENTAGE,
        weightUnit: WeightUnit.KILOGRAM,
        temperatureUnit: TemperatureUnit.CELSIUS,
        indent: 2,
      });

      expect(result).toEqual([
        '\t\t- **Indented Route**:',
        '\t\t\t- **ID**: rd5',
        '\t\t\t- **Number of charging stop**: ',
        '\t\t\t- **Energy consumption**:  kW',
        '\t\t\t- **Distance**:  kilometer',
        '\t\t\t- **Duration**:',
        '\t\t\t\t- **Total duration of the trip**:  seconds',
        '\t\t\t\t- **While driving**:  seconds',
        '\t\t\t\t- **While charging**:  seconds',
        '\t\t\t- **Elevation**:',
        '\t\t\t\t- **Going up**:  kilometer',
        '\t\t\t\t- **Doing down**:  kilometer',
        '\t\t\t\t- **Maximum elevation height**:  kilometer',
        '\t\t\t\t- **Minimum elevation height**:  kilometer',
        '\t\t\t- **Legs**:',
        '\t\t\t- **Range at Origin**: 80 percentage',
        '\t\t\t- **Range at Destination**: 70 percentage',
        '\t\t\t- **Tags**: None',
      ]);
    });

    it('should handle missing tags property', () => {
      const routeDetails: RouteDetails = {
        id: 'rd7',
        legs: [],
        range_at_origin: 10,
        range_at_destination: 5,
      } as any;

      const result = MappingRouteUtil.mapRouteDetails({
        title: 'No Tags',
        routeDetails,
        distanceUnit: DistanceUnit.KILOMETER,
        stateOfChargeUnit: StateOfChargeUnit.PERCENTAGE,
        weightUnit: WeightUnit.KILOGRAM,
        temperatureUnit: TemperatureUnit.CELSIUS,
      });

      expect(result).toContain('\t- **Tags**: None');
    });

    it('should handle legs with station missing evse_id and connector_id', () => {
      const routeDetails: RouteDetails = {
        id: 'rd8',
        legs: [
          {
            type: 'charge',
            station: {
              station_id: 'st2',
            },
            origin: { geometry: { coordinates: [0, 0] }, properties: { name: 'O' } },
            destination: { geometry: { coordinates: [1, 1] }, properties: { name: 'D' } },
          },
        ],
        range_at_origin: 60,
        range_at_destination: 50,
      } as any;

      const result = MappingRouteUtil.mapRouteDetails({
        title: 'Station Missing IDs',
        routeDetails,
        distanceUnit: DistanceUnit.KILOMETER,
        stateOfChargeUnit: StateOfChargeUnit.PERCENTAGE,
        weightUnit: WeightUnit.KILOGRAM,
        temperatureUnit: TemperatureUnit.CELSIUS,
      });

      expect(result.some(line => line.includes('**EVSE ID**: Not specified'))).toBe(true);
      expect(result.some(line => line.includes('**Connector ID**: Not specified'))).toBe(true);
    });

    it('should handle legs with missing station property', () => {
      const routeDetails: RouteDetails = {
        id: 'rd9',
        legs: [
          {
            type: 'drive',
            origin: { geometry: { coordinates: [2, 3] }, properties: { name: 'O2' } },
            destination: { geometry: { coordinates: [4, 5] }, properties: { name: 'D2' } },
          },
        ],
        range_at_origin: 90,
        range_at_destination: 80,
      } as any;

      const result = MappingRouteUtil.mapRouteDetails({
        title: 'No Station',
        routeDetails,
        distanceUnit: DistanceUnit.KILOMETER,
        stateOfChargeUnit: StateOfChargeUnit.PERCENTAGE,
        weightUnit: WeightUnit.KILOGRAM,
        temperatureUnit: TemperatureUnit.CELSIUS,
      });

      expect(result.some(line => line.includes('**Station**'))).toBe(false);
    });

    it('should handle alternative stations with empty coordinates', () => {
      const routeDetails: RouteDetails = {
        id: 'rd11',
        legs: [],
        range_at_origin: 70,
        range_at_destination: 60,
        alternative_stations: [
          {
            location: { coordinates: [] },
            speed: 0,
            status: 'unknown',
          },
        ],
      } as any;

      const result = MappingRouteUtil.mapRouteDetails({
        title: 'Empty Alt Station Coordinates',
        routeDetails,
        distanceUnit: DistanceUnit.KILOMETER,
        stateOfChargeUnit: StateOfChargeUnit.PERCENTAGE,
        weightUnit: WeightUnit.KILOGRAM,
        temperatureUnit: TemperatureUnit.CELSIUS,
      });

      expect(result).toContain('\t- **Alternative Stations**:');
      expect(
        result.some(line => line.includes('Station at [] with speed 0 and status unknown')),
      ).toBe(true);
    });

    it('should map routeDetails to formatted string when most of the leg details are missing', () => {
      const result = MappingRouteUtil.mapRouteDetails({
        title: 'Test Route',
        routeDetails: {
          id: 'rd2',
          charges: 1,
          consumption: 20,
          distance: 200,
          durations: {
            total: 4000,
            driving: 3500,
            charging: 500,
            ferry: 0,
            stopover: 0,
          },
          elevation: {
            up: 150,
            down: 120,
            maximum: 250,
            minimum: 70,
          },
          range_at_origin: 110,
          range_at_destination: 80,
          tags: [RouteDetailsTag.ROAD],
          alternative_stations: [],
          path_plot: [],
          polyline: '',
          savings: { average_energy_price: 0, average_gas_price: 0, money: 0 },
          legs: [
            {
              origin: {
                type: FeatureType.FEATURE,
                geometry: { type: PointType.POINT, coordinates: [] },
                properties: {},
              },
              destination: {
                type: FeatureType.FEATURE,
                geometry: { type: PointType.POINT, coordinates: [] },
                properties: {},
              },
              distance: 0,
              durations: { total: 0, driving: 0, charging: 0, ferry: 0, stopover: 0 },
              consumption: 0,
              type: RouteDetailsLegType.STATION,
              tags: [],
              range_after_charge: 0,
              range_at_origin: 0,
              range_at_destination: 0,
              station: {
                station_id: 'st2',
                connector_id: 'conn1',
                evse_id: 'evse1',
              },
              polyline: '',
              sections: [],
              maneuvers: [],
            },
          ],
        },
        distanceUnit: DistanceUnit.KILOMETER,
        stateOfChargeUnit: StateOfChargeUnit.PERCENTAGE,
        weightUnit: WeightUnit.KILOGRAM,
        temperatureUnit: TemperatureUnit.CELSIUS,
      });

      expect(result).toEqual([
        '- **Test Route**:',
        '\t- **ID**: rd2',
        '\t- **Number of charging stop**: 1',
        '\t- **Energy consumption**: 20 kW',
        '\t- **Distance**: 200 kilometer',
        '\t- **Duration**:',
        '\t\t- **Total duration of the trip**: 4000 seconds',
        '\t\t- **While driving**: 3500 seconds',
        '\t\t- **While charging**: 500 seconds',
        '\t- **Elevation**:',
        '\t\t- **Going up**: 150 kilometer',
        '\t\t- **Doing down**: 120 kilometer',
        '\t\t- **Maximum elevation height**: 250 kilometer',
        '\t\t- **Minimum elevation height**: 70 kilometer',
        '\t- **Legs**:',
        '\t\t- Leg from undefined [] to undefined []:\n\t\t\t- **Type of the leg**: station\n\t\t\t- **Energy consumption**: 0 kWh\n\t\t\t- **Distance**: 0 kilometer\n\t\t\t- **Duration**:\n\t\t\t\t- **Total duration of the trip**: 0 seconds\n\t\t\t\t- **While driving**: 0 seconds\n\t\t\t\t- **While charging**: 0 seconds\n\t\t\t- **Tags**: \n\t\t\t- **Station**:\n\t\t\t\t- **Station ID**: st2\n\t\t\t\t- **EVSE ID**: evse1\n\t\t\t\t- **Connector ID**: conn1\n\t\t\t- **Range after charge at the end of the leg**: 0 percentage\n\t\t\t- **Range at Origin**: 0 percentage\n\t\t\t- **Range at Destination**: 0 percentage\n\t\t\t- **Origin**:\n\t\t\t\t- **Name**: Not specified\n\t\t\t\t- **Coordinates**: []\n\t\t\t\t- **Temperature**: Not specified Celsius\n\t\t\t\t- **Air pressure**: Not specified Pa\n\t\t\t\t- **Solar irradiance**: Not specified\n\t\t\t\t- **Total Cargo Weight**: 0 kilogram\n\t\t\t\t- **Total Occupant Weight**: 0 kilogram\n\t\t\t- **Destination**:\n\t\t\t\t- **Name**: Not specified\n\t\t\t\t- **Coordinates**: []\n\t\t\t\t- **Temperature**: Not specified Celsius\n\t\t\t\t- **Air pressure**: Not specified Pa\n\t\t\t\t- **Solar irradiance**: Not specified\n\t\t\t\t- **Total Cargo Weight**: 0 kilogram\n\t\t\t\t- **Total Occupant Weight**: 0 kilogram',
        '\t- **Range at Origin**: 110 percentage',
        '\t- **Range at Destination**: 80 percentage',
        '\t- **Tags**: road',
      ]);
    });
  });
});
