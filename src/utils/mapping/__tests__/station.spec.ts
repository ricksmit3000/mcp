import {
  HeavyVehiclesEUType,
  HeavyVehiclesFacility,
  Maybe,
  OCPIAdditionalGeoLocation,
  OCPIFacility,
  OCPIStatus,
  OCPIStatusSchedule,
  Operator,
  StationHeavyVehiclesProperties,
  StationHeavyVehiclesRestrictions,
} from '@chargetrip/types';
import { MappingPricesUtil } from '../prices';
import { MappingStationUtil } from '../station';
import { MappingTariffUtil } from '../tariff';
import { MappingUtil } from '../util';

jest.mock('../util', () => ({
  MappingUtil: {
    mapAddress: jest.fn(),
    mapEnergyMix: jest.fn(),
    mapImages: jest.fn(),
    mapOpeningTimes: jest.fn(),
    mapWeekday: jest.fn(),
    mapConnectorType: jest.fn(),
  },
}));
jest.mock('../prices', () => ({
  MappingPricesUtil: {
    mapStationPrices: jest.fn(),
  },
}));
jest.mock('../tariff', () => ({
  MappingTariffUtil: {
    mapTariffs: jest.fn(),
  },
}));

describe('MappingStationUtil', () => {
  describe('mapOperator', () => {
    it('should return an empty array if operator is undefined', () => {
      const result = MappingStationUtil.mapOperator({
        title: 'Operator',
        operator: undefined as any,
      });
      expect(result).toEqual([]);
    });

    it('should return formatted string with operator name and id', () => {
      const operator: Operator = {
        id: 'op123',
        name: 'Test Operator',
      };
      const result = MappingStationUtil.mapOperator({ title: 'Operator', operator });
      expect(result).toEqual(['- **Operator**: Test Operator (ID: op123)']);
    });

    it('should return formatted string with operator name and no id', () => {
      const operator: Operator = {
        name: 'Test Operator',
      } as Operator;
      const result = MappingStationUtil.mapOperator({ title: 'Operator', operator });
      expect(result).toEqual(['- **Operator**: Test Operator ']);
    });

    it('should return formatted string with "Unknown" if name is missing', () => {
      const operator: Operator = {
        id: 'op123',
      } as Operator;
      const result = MappingStationUtil.mapOperator({ title: 'Operator', operator });
      expect(result).toEqual(['- **Operator**: Unknown (ID: op123)']);
    });

    it('should apply indentation based on indent parameter', () => {
      const operator: Operator = {
        id: 'op123',
        name: 'Test Operator',
      } as Operator;
      const result = MappingStationUtil.mapOperator({ title: 'Operator', operator, indent: 2 });
      expect(result).toEqual(['\t\t- **Operator**: Test Operator (ID: op123)']);
    });
  });

  describe('mapStationList', () => {
    let mockMapOperator: jest.SpyInstance;

    beforeEach(() => {
      mockMapOperator = jest.spyOn(MappingStationUtil, 'mapOperator');
    });

    afterEach(() => {
      jest.clearAllMocks();
    });

    it('should return formatted station details with all fields', () => {
      mockMapOperator.mockReturnValue(['\t- **Operator**: Mock Operator (ID: op1)']);
      const station = {
        id: 'station1',
        name: 'Station Name',
        country_code: 'NL',
        party_id: 'PARTY',
        location: { coordinates: [4.9, 52.3] },
        speed: 50,
        operator: { id: 'op1', name: 'Mock Operator' },
      } as any;

      const result = MappingStationUtil.mapStationList({ station });

      expect(result).toEqual([
        '- **Station Name** (station ID: station1) has the following details:',
        '\t- **Country Code**: NL',
        '\t- **Party ID**: PARTY',
        '\t- **Location**: [4.9, 52.3]',
        '\t- **Speed**: 50',
        '\t- **Operator**: Mock Operator (ID: op1)',
      ]);
      expect(mockMapOperator).toHaveBeenCalledWith({
        title: 'Operator',
        operator: station.operator,
        indent: 1,
      });
    });

    it('should handle missing optional fields gracefully', () => {
      mockMapOperator.mockReturnValue([]);
      const station = {
        id: 'station2',
        name: 'Station 2',
        operator: undefined,
      } as any;

      const result = MappingStationUtil.mapStationList({ station });

      expect(result).toEqual([
        '- **Station 2** (station ID: station2) has the following details:',
        '\t- **Country Code**: Not specified',
        '\t- **Party ID**: Not specified',
        '\t- **Speed**: Not specified',
      ]);
      expect(mockMapOperator).toHaveBeenCalledWith({
        title: 'Operator',
        operator: undefined,
        indent: 1,
      });
    });

    it('should apply indentation based on indent parameter', () => {
      mockMapOperator.mockReturnValue(['\t\t- **Operator**: Indented Operator']);
      const station = {
        id: 'station3',
        name: 'Indented Station',
        country_code: 'US',
        party_id: 'PID',
        speed: 22,
        operator: { id: 'op2', name: 'Indented Operator' },
      } as any;

      const result = MappingStationUtil.mapStationList({ station, indent: 2 });

      expect(result).toEqual([
        '\t\t- **Indented Station** (station ID: station3) has the following details:',
        '\t\t\t- **Country Code**: US',
        '\t\t\t- **Party ID**: PID',
        '\t\t\t- **Speed**: 22',
        '\t\t- **Operator**: Indented Operator',
      ]);
      expect(mockMapOperator).toHaveBeenCalledWith({
        title: 'Operator',
        operator: station.operator,
        indent: 3,
      });
    });

    it('should not include location if coordinates are missing', () => {
      mockMapOperator.mockReturnValue([]);
      const station = {
        id: 'station4',
        name: 'No Location Station',
        country_code: 'DE',
        party_id: 'DEMO',
        speed: 11,
        location: {},
      } as any;

      const result = MappingStationUtil.mapStationList({ station });

      expect(result).toEqual([
        '- **No Location Station** (station ID: station4) has the following details:',
        '\t- **Country Code**: DE',
        '\t- **Party ID**: DEMO',
        '\t- **Speed**: 11',
      ]);
    });

    it('should handle station with empty coordinates array', () => {
      mockMapOperator.mockReturnValue([]);
      const station = {
        id: 'station5',
        name: 'Empty Coords Station',
        country_code: 'FR',
        party_id: 'FR01',
        speed: 7,
        location: { coordinates: [] },
      } as any;

      const result = MappingStationUtil.mapStationList({ station });

      expect(result).toEqual([
        '- **Empty Coords Station** (station ID: station5) has the following details:',
        '\t- **Country Code**: FR',
        '\t- **Party ID**: FR01',
        '\t- **Location**: []',
        '\t- **Speed**: 7',
      ]);
    });

    it('should handle station with null location', () => {
      mockMapOperator.mockReturnValue([]);
      const station = {
        id: 'station6',
        name: 'Null Location Station',
        country_code: 'BE',
        party_id: 'BE01',
        speed: 15,
        location: null,
      } as any;

      const result = MappingStationUtil.mapStationList({ station });

      expect(result).toEqual([
        '- **Null Location Station** (station ID: station6) has the following details:',
        '\t- **Country Code**: BE',
        '\t- **Party ID**: BE01',
        '\t- **Speed**: 15',
      ]);
    });

    it('should handle station with missing name', () => {
      mockMapOperator.mockReturnValue([]);
      const station = {
        id: 'station7',
        country_code: 'IT',
        party_id: 'IT01',
        speed: 20,
      } as any;

      const result = MappingStationUtil.mapStationList({ station });

      expect(result).toEqual([
        '- **undefined** (station ID: station7) has the following details:',
        '\t- **Country Code**: IT',
        '\t- **Party ID**: IT01',
        '\t- **Speed**: 20',
      ]);
    });

    it('should handle station with speed 0', () => {
      mockMapOperator.mockReturnValue([]);
      const station = {
        id: 'station8',
        name: 'Zero Speed Station',
        country_code: 'ES',
        party_id: 'ES01',
        speed: 0,
      } as any;

      const result = MappingStationUtil.mapStationList({ station });

      expect(result).toEqual([
        '- **Zero Speed Station** (station ID: station8) has the following details:',
        '\t- **Country Code**: ES',
        '\t- **Party ID**: ES01',
        '\t- **Speed**: 0',
      ]);
    });

    it('should handle station with all fields missing except id and name', () => {
      mockMapOperator.mockReturnValue([]);
      const station = {
        id: 'station9',
        name: 'Minimal Station',
      } as any;

      const result = MappingStationUtil.mapStationList({ station });

      expect(result).toEqual([
        '- **Minimal Station** (station ID: station9) has the following details:',
        '\t- **Country Code**: Not specified',
        '\t- **Party ID**: Not specified',
        '\t- **Speed**: Not specified',
      ]);
    });
  });

  describe('mapStation', () => {
    let mockMapAddress: jest.SpyInstance;
    let mockMapEnergyMix: jest.SpyInstance;
    let mockMapEntranceForNavigation: jest.SpyInstance;
    let mockMapFacilitiesAndAmenities: jest.SpyInstance;
    let mockMapVehicles: jest.SpyInstance;
    let mockMapImages: jest.SpyInstance;
    let mockMapOpeningTimes: jest.SpyInstance;
    let mockMapOperator: jest.SpyInstance;
    let mockMapReliabilityScore: jest.SpyInstance;
    let mockMapPredictedOccupancy: jest.SpyInstance;
    let mockMapRelatedLocations: jest.SpyInstance;
    let mockMapStationRoaming: jest.SpyInstance;
    let mockMapAdHocAuthorisationPaymentMethods: jest.SpyInstance;
    let mockMapStationEvse: jest.SpyInstance;

    beforeEach(() => {
      // The above is a workaround for static methods, but let's mock the static methods directly:
      mockMapAddress = jest.spyOn(MappingUtil, 'mapAddress').mockReturnValue(['- Address']);
      mockMapEnergyMix = jest.spyOn(MappingUtil, 'mapEnergyMix').mockReturnValue(['- EnergyMix']);
      mockMapImages = jest.spyOn(MappingUtil, 'mapImages').mockReturnValue(['- Images']);
      mockMapOpeningTimes = jest
        .spyOn(MappingUtil, 'mapOpeningTimes')
        .mockReturnValue(['- OpeningTimes']);
      jest.spyOn(MappingUtil, 'mapWeekday').mockImplementation(w => `day_${w}`);

      mockMapEntranceForNavigation = jest
        .spyOn(MappingStationUtil, 'mapEntranceForNavigation')
        .mockReturnValue(['- EntranceForNavigation']);
      mockMapFacilitiesAndAmenities = jest
        .spyOn(MappingStationUtil, 'mapFacilitiesAndAmenities')
        .mockReturnValue(['- FacilitiesAndAmenities']);
      mockMapVehicles = jest
        .spyOn(MappingStationUtil, 'mapVehicles')
        .mockReturnValue(['- Vehicles']);
      mockMapOperator = jest
        .spyOn(MappingStationUtil, 'mapOperator')
        .mockReturnValue(['- Operator']);
      mockMapReliabilityScore = jest
        .spyOn(MappingStationUtil, 'mapReliabilityScore')
        .mockReturnValue(['- ReliabilityScore']);
      mockMapPredictedOccupancy = jest
        .spyOn(MappingStationUtil, 'mapPredictedOccupancy')
        .mockReturnValue(['- PredictedOccupancy']);
      mockMapRelatedLocations = jest
        .spyOn(MappingStationUtil, 'mapRelatedLocations')
        .mockReturnValue(['- RelatedLocations']);
      mockMapStationRoaming = jest
        .spyOn(MappingStationUtil, 'mapStationRoaming')
        .mockReturnValue(['- Roaming']);
      mockMapAdHocAuthorisationPaymentMethods = jest
        .spyOn(MappingStationUtil, 'mapAdHocAuthorisationPaymentMethods')
        .mockReturnValue(['- AdHocPaymentMethods']);
      mockMapStationEvse = jest
        .spyOn(MappingStationUtil, 'mapStationEvse')
        .mockReturnValue(['- EVSE']);
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('should return formatted station details with all fields', () => {
      const station = {
        id: 'station1',
        name: 'Station Name',
        party_id: 'PID',
        country_code: 'NL',
        physical_address: 'Some address',
        access_type: 'public',
        location: { coordinates: [1, 2] },
        elevation: 10,
        last_updated: '2024-01-01',
        location_category: 'urban',
        energy_mix: {},
        entrance_for_navigation: [{}],
        facilities: ['wifi'],
        amenities: { toilet: 'yes' },
        vehicle_restrictions: {},
        heavy_vehicles_properties: {},
        heavy_vehicles_restrictions: {},
        images: [],
        opening_times: {},
        support_phone_number: '12345',
        charging_when_closed: true,
        operator: {},
        suboperator: {},
        owner: {},
        parking_type: 'garage',
        realtime: true,
        reliability_score: 4,
        predicted_occupancy: [],
        related_locations: [],
        roaming: [],
        speed: 50,
        status: 'AVAILABLE',
        time_zone: 'Europe/Amsterdam',
        adhoc_authorisation_payment_method: [],
        charging_behaviour: { code: 'CB1', description: 'desc' },
        evses: [{}, {}],
      } as any;

      const units = { distanceUnit: 'm', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**Station Name** (charging station ID: _station1_) has the following details:',
        '- **Party ID**: PID',
        '- **Country Code**: NL',
        '- Address',
        '- **Access type**: public',
        '- **Coordinates**: [1, 2]',
        '- **Elevation**: 10 m',
        '- **Last Updated**: 2024-01-01',
        '- **Location Category**: urban',
        '- EnergyMix',
        '- EntranceForNavigation',
        '- FacilitiesAndAmenities',
        '- Vehicles',
        '- Images',
        '- OpeningTimes',
        '- **Support Phone Number**: 12345',
        '- **Charging when closed**: Yes',
        '- Operator',
        '- Operator',
        '- Operator',
        '- **Parking Type**: garage',
        '- **Realtime**: Yes',
        '- ReliabilityScore',
        '- PredictedOccupancy',
        '- RelatedLocations',
        '- Roaming',
        '- **Maximum charging speed**: 50',
        '- **Best availability status**: AVAILABLE',
        '- **Time Zone**: Europe/Amsterdam',
        '- AdHocPaymentMethods',
        '- **Charging behavior**: CB1 - desc',
        '- **EVSEs**:',
        '- EVSE',
        '- EVSE',
      ]);
    });

    it('should handle missing optional fields gracefully', () => {
      mockMapAddress.mockReturnValue([]);
      mockMapEnergyMix.mockReturnValue([]);
      mockMapEntranceForNavigation.mockReturnValue([]);
      mockMapFacilitiesAndAmenities.mockReturnValue([]);
      mockMapVehicles.mockReturnValue([]);
      mockMapImages.mockReturnValue([]);
      mockMapOpeningTimes.mockReturnValue([]);
      mockMapOperator.mockReturnValue([]);
      mockMapReliabilityScore.mockReturnValue([]);
      mockMapPredictedOccupancy.mockReturnValue([]);
      mockMapRelatedLocations.mockReturnValue([]);
      mockMapStationRoaming.mockReturnValue([]);
      mockMapAdHocAuthorisationPaymentMethods.mockReturnValue([]);
      mockMapStationEvse.mockReturnValue([]);

      const station = {
        id: 'station2',
        name: 'Station 2',
        location: null,
        evses: [],
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**Station 2** (charging station ID: _station2_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: Not specified km',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should handle station with missing name', () => {
      const station = {
        id: 'station3',
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**undefined** (charging station ID: _station3_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- Address',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: Not specified km',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- EnergyMix',
        '- EntranceForNavigation',
        '- FacilitiesAndAmenities',
        '- Vehicles',
        '- Images',
        '- OpeningTimes',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- Operator',
        '- Operator',
        '- Operator',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- ReliabilityScore',
        '- PredictedOccupancy',
        '- RelatedLocations',
        '- Roaming',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- AdHocPaymentMethods',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should call all mapping methods with correct arguments', () => {
      const station = {
        id: 'station4',
        name: 'Station 4',
        physical_address: 'addr',
        energy_mix: {},
        entrance_for_navigation: [{}],
        facilities: [],
        amenities: {},
        vehicle_restrictions: {},
        heavy_vehicles_properties: {},
        heavy_vehicles_restrictions: {},
        images: [],
        opening_times: {},
        operator: {},
        suboperator: {},
        owner: {},
        reliability_score: 3,
        predicted_occupancy: [],
        related_locations: [],
        roaming: [],
        adhoc_authorisation_payment_method: [],
        charging_behaviour: {},
        evses: [{}],
        location: { coordinates: [1, 2] },
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      MappingStationUtil.mapStation({ station, units });

      expect(MappingUtil.mapAddress).toHaveBeenCalledWith({
        address: station.physical_address,
        indent: 0,
      });
      expect(MappingUtil.mapEnergyMix).toHaveBeenCalledWith({
        energyMix: station.energy_mix,
        indent: 0,
      });
      expect(MappingStationUtil.mapEntranceForNavigation).toHaveBeenCalledWith({
        entranceForNavigation: station.entrance_for_navigation,
        indent: 0,
      });
      expect(MappingStationUtil.mapFacilitiesAndAmenities).toHaveBeenCalledWith({
        facilities: station.facilities,
        amenities: station.amenities,
        indent: 0,
      });
      expect(MappingStationUtil.mapVehicles).toHaveBeenCalledWith({
        vehicleRestrictions: station.vehicle_restrictions,
        heavyVehiclesProperties: station.heavy_vehicles_properties,
        heavyVehiclesRestrictions: station.heavy_vehicles_restrictions,
        units,
        indent: 0,
      });
      expect(MappingUtil.mapImages).toHaveBeenCalledWith({ images: station.images, indent: 0 });
      expect(MappingUtil.mapOpeningTimes).toHaveBeenCalledWith({
        openingTimes: station.opening_times,
        indent: 0,
      });
      expect(MappingStationUtil.mapOperator).toHaveBeenCalledWith({
        title: 'Operator',
        operator: station.operator,
        indent: 0,
      });
      expect(MappingStationUtil.mapOperator).toHaveBeenCalledWith({
        title: 'SubOperator',
        operator: station.suboperator,
        indent: 0,
      });
      expect(MappingStationUtil.mapOperator).toHaveBeenCalledWith({
        title: 'Owner',
        operator: station.owner,
        indent: 0,
      });
      expect(MappingStationUtil.mapReliabilityScore).toHaveBeenCalledWith({
        reliability_score: station.reliability_score,
        indent: 0,
      });
      expect(MappingStationUtil.mapPredictedOccupancy).toHaveBeenCalledWith({
        predictedOccupancy: station.predicted_occupancy,
        indent: 0,
      });
      expect(MappingStationUtil.mapRelatedLocations).toHaveBeenCalledWith({
        relatedLocations: station.related_locations,
        indent: 0,
      });
      expect(MappingStationUtil.mapStationRoaming).toHaveBeenCalledWith({
        roaming: station.roaming,
        indent: 0,
      });
      expect(MappingStationUtil.mapAdHocAuthorisationPaymentMethods).toHaveBeenCalledWith({
        adhocAuthorisationPaymentMethods: station.adhoc_authorisation_payment_method,
        indent: 0,
      });
      expect(MappingStationUtil.mapStationEvse).toHaveBeenCalledWith({
        evse: station.evses[0],
        indent: 1,
      });
    });

    it('should handle evses as undefined', () => {
      const station = {
        id: 'station5',
        name: 'Station 5',
        evses: undefined,
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**Station 5** (charging station ID: _station5_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- Address',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: Not specified km',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- EnergyMix',
        '- EntranceForNavigation',
        '- FacilitiesAndAmenities',
        '- Vehicles',
        '- Images',
        '- OpeningTimes',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- Operator',
        '- Operator',
        '- Operator',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- ReliabilityScore',
        '- PredictedOccupancy',
        '- RelatedLocations',
        '- Roaming',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- AdHocPaymentMethods',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should handle evses as empty array', () => {
      const station = {
        id: 'station6',
        name: 'Station 6',
        evses: [],
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**Station 6** (charging station ID: _station6_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- Address',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: Not specified km',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- EnergyMix',
        '- EntranceForNavigation',
        '- FacilitiesAndAmenities',
        '- Vehicles',
        '- Images',
        '- OpeningTimes',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- Operator',
        '- Operator',
        '- Operator',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- ReliabilityScore',
        '- PredictedOccupancy',
        '- RelatedLocations',
        '- Roaming',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- AdHocPaymentMethods',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should handle station with undefined evses property', () => {
      const station = {
        id: 'station10',
        name: 'No EVSE Station',
        evses: undefined,
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**No EVSE Station** (charging station ID: _station10_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- Address',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: Not specified km',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- EnergyMix',
        '- EntranceForNavigation',
        '- FacilitiesAndAmenities',
        '- Vehicles',
        '- Images',
        '- OpeningTimes',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- Operator',
        '- Operator',
        '- Operator',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- ReliabilityScore',
        '- PredictedOccupancy',
        '- RelatedLocations',
        '- Roaming',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- AdHocPaymentMethods',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should handle station with null evses property', () => {
      const station = {
        id: 'station11',
        name: 'Null EVSE Station',
        evses: null,
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**Null EVSE Station** (charging station ID: _station11_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- Address',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: Not specified km',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- EnergyMix',
        '- EntranceForNavigation',
        '- FacilitiesAndAmenities',
        '- Vehicles',
        '- Images',
        '- OpeningTimes',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- Operator',
        '- Operator',
        '- Operator',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- ReliabilityScore',
        '- PredictedOccupancy',
        '- RelatedLocations',
        '- Roaming',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- AdHocPaymentMethods',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should handle station with empty evses array', () => {
      const station = {
        id: 'station12',
        name: 'Empty EVSE Station',
        evses: [],
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**Empty EVSE Station** (charging station ID: _station12_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- Address',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: Not specified km',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- EnergyMix',
        '- EntranceForNavigation',
        '- FacilitiesAndAmenities',
        '- Vehicles',
        '- Images',
        '- OpeningTimes',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- Operator',
        '- Operator',
        '- Operator',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- ReliabilityScore',
        '- PredictedOccupancy',
        '- RelatedLocations',
        '- Roaming',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- AdHocPaymentMethods',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should handle station with undefined location property', () => {
      const station = {
        id: 'station13',
        name: 'No Location Station',
        location: undefined,
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**No Location Station** (charging station ID: _station13_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- Address',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: Not specified km',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- EnergyMix',
        '- EntranceForNavigation',
        '- FacilitiesAndAmenities',
        '- Vehicles',
        '- Images',
        '- OpeningTimes',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- Operator',
        '- Operator',
        '- Operator',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- ReliabilityScore',
        '- PredictedOccupancy',
        '- RelatedLocations',
        '- Roaming',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- AdHocPaymentMethods',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should handle station with location but undefined coordinates', () => {
      const station = {
        id: 'station14',
        name: 'No Coords Station',
        location: {},
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**No Coords Station** (charging station ID: _station14_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- Address',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: Not specified km',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- EnergyMix',
        '- EntranceForNavigation',
        '- FacilitiesAndAmenities',
        '- Vehicles',
        '- Images',
        '- OpeningTimes',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- Operator',
        '- Operator',
        '- Operator',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- ReliabilityScore',
        '- PredictedOccupancy',
        '- RelatedLocations',
        '- Roaming',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- AdHocPaymentMethods',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should handle station with location and empty coordinates array', () => {
      const station = {
        id: 'station15',
        name: 'Empty Coords Station',
        location: { coordinates: [] },
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**Empty Coords Station** (charging station ID: _station15_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- Address',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: Not specified km',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- EnergyMix',
        '- EntranceForNavigation',
        '- FacilitiesAndAmenities',
        '- Vehicles',
        '- Images',
        '- OpeningTimes',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- Operator',
        '- Operator',
        '- Operator',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- ReliabilityScore',
        '- PredictedOccupancy',
        '- RelatedLocations',
        '- Roaming',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- AdHocPaymentMethods',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should handle station with missing charging_when_closed', () => {
      const station = {
        id: 'station16',
        name: 'No Charging When Closed',
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**No Charging When Closed** (charging station ID: _station16_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- Address',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: Not specified km',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- EnergyMix',
        '- EntranceForNavigation',
        '- FacilitiesAndAmenities',
        '- Vehicles',
        '- Images',
        '- OpeningTimes',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- Operator',
        '- Operator',
        '- Operator',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- ReliabilityScore',
        '- PredictedOccupancy',
        '- RelatedLocations',
        '- Roaming',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- AdHocPaymentMethods',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should handle station with charging_when_closed true', () => {
      const station = {
        id: 'station17',
        name: 'Charging When Closed',
        charging_when_closed: true,
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**Charging When Closed** (charging station ID: _station17_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- Address',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: Not specified km',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- EnergyMix',
        '- EntranceForNavigation',
        '- FacilitiesAndAmenities',
        '- Vehicles',
        '- Images',
        '- OpeningTimes',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: Yes',
        '- Operator',
        '- Operator',
        '- Operator',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- ReliabilityScore',
        '- PredictedOccupancy',
        '- RelatedLocations',
        '- Roaming',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- AdHocPaymentMethods',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should handle station with realtime true', () => {
      const station = {
        id: 'station18',
        name: 'Realtime Station',
        realtime: true,
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**Realtime Station** (charging station ID: _station18_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- Address',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: Not specified km',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- EnergyMix',
        '- EntranceForNavigation',
        '- FacilitiesAndAmenities',
        '- Vehicles',
        '- Images',
        '- OpeningTimes',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- Operator',
        '- Operator',
        '- Operator',
        '- **Parking Type**: Not specified',
        '- **Realtime**: Yes',
        '- ReliabilityScore',
        '- PredictedOccupancy',
        '- RelatedLocations',
        '- Roaming',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- AdHocPaymentMethods',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should handle station with realtime false', () => {
      const station = {
        id: 'station19',
        name: 'Not Realtime Station',
        realtime: false,
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**Not Realtime Station** (charging station ID: _station19_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- Address',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: Not specified km',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- EnergyMix',
        '- EntranceForNavigation',
        '- FacilitiesAndAmenities',
        '- Vehicles',
        '- Images',
        '- OpeningTimes',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- Operator',
        '- Operator',
        '- Operator',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- ReliabilityScore',
        '- PredictedOccupancy',
        '- RelatedLocations',
        '- Roaming',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- AdHocPaymentMethods',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should handle station with missing charging_behaviour', () => {
      const station = {
        id: 'station20',
        name: 'No Charging Behaviour',
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**No Charging Behaviour** (charging station ID: _station20_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- Address',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: Not specified km',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- EnergyMix',
        '- EntranceForNavigation',
        '- FacilitiesAndAmenities',
        '- Vehicles',
        '- Images',
        '- OpeningTimes',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- Operator',
        '- Operator',
        '- Operator',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- ReliabilityScore',
        '- PredictedOccupancy',
        '- RelatedLocations',
        '- Roaming',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- AdHocPaymentMethods',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should handle station with charging_behaviour code but no description', () => {
      const station = {
        id: 'station21',
        name: 'Charging Behaviour Code Only',
        charging_behaviour: { code: 'CB2' },
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**Charging Behaviour Code Only** (charging station ID: _station21_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- Address',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: Not specified km',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- EnergyMix',
        '- EntranceForNavigation',
        '- FacilitiesAndAmenities',
        '- Vehicles',
        '- Images',
        '- OpeningTimes',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- Operator',
        '- Operator',
        '- Operator',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- ReliabilityScore',
        '- PredictedOccupancy',
        '- RelatedLocations',
        '- Roaming',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- AdHocPaymentMethods',
        '- **Charging behavior**: CB2 - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should handle station with charging_behaviour description but no code', () => {
      const station = {
        id: 'station22',
        name: 'Charging Behaviour Desc Only',
        charging_behaviour: { description: 'desc only' },
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**Charging Behaviour Desc Only** (charging station ID: _station22_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- Address',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: Not specified km',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- EnergyMix',
        '- EntranceForNavigation',
        '- FacilitiesAndAmenities',
        '- Vehicles',
        '- Images',
        '- OpeningTimes',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- Operator',
        '- Operator',
        '- Operator',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- ReliabilityScore',
        '- PredictedOccupancy',
        '- RelatedLocations',
        '- Roaming',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- AdHocPaymentMethods',
        '- **Charging behavior**: Not specified - desc only',
        '- **EVSEs**:',
      ]);
    });

    it('should handle station with missing speed', () => {
      const station = {
        id: 'station23',
        name: 'No Speed Station',
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**No Speed Station** (charging station ID: _station23_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- Address',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: Not specified km',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- EnergyMix',
        '- EntranceForNavigation',
        '- FacilitiesAndAmenities',
        '- Vehicles',
        '- Images',
        '- OpeningTimes',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- Operator',
        '- Operator',
        '- Operator',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- ReliabilityScore',
        '- PredictedOccupancy',
        '- RelatedLocations',
        '- Roaming',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- AdHocPaymentMethods',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should handle station with speed 0', () => {
      const station = {
        id: 'station24',
        name: 'Zero Speed Station',
        speed: 0,
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**Zero Speed Station** (charging station ID: _station24_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- Address',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: Not specified km',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- EnergyMix',
        '- EntranceForNavigation',
        '- FacilitiesAndAmenities',
        '- Vehicles',
        '- Images',
        '- OpeningTimes',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- Operator',
        '- Operator',
        '- Operator',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- ReliabilityScore',
        '- PredictedOccupancy',
        '- RelatedLocations',
        '- Roaming',
        '- **Maximum charging speed**: 0',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- AdHocPaymentMethods',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should handle station with missing status', () => {
      const station = {
        id: 'station25',
        name: 'No Status Station',
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**No Status Station** (charging station ID: _station25_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- Address',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: Not specified km',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- EnergyMix',
        '- EntranceForNavigation',
        '- FacilitiesAndAmenities',
        '- Vehicles',
        '- Images',
        '- OpeningTimes',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- Operator',
        '- Operator',
        '- Operator',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- ReliabilityScore',
        '- PredictedOccupancy',
        '- RelatedLocations',
        '- Roaming',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- AdHocPaymentMethods',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should handle station with status', () => {
      const station = {
        id: 'station26',
        name: 'Status Station',
        status: 'BUSY',
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**Status Station** (charging station ID: _station26_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- Address',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: Not specified km',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- EnergyMix',
        '- EntranceForNavigation',
        '- FacilitiesAndAmenities',
        '- Vehicles',
        '- Images',
        '- OpeningTimes',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- Operator',
        '- Operator',
        '- Operator',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- ReliabilityScore',
        '- PredictedOccupancy',
        '- RelatedLocations',
        '- Roaming',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: BUSY',
        '- **Time Zone**: Not specified',
        '- AdHocPaymentMethods',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should handle station with missing time_zone', () => {
      const station = {
        id: 'station27',
        name: 'No Timezone Station',
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**No Timezone Station** (charging station ID: _station27_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- Address',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: Not specified km',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- EnergyMix',
        '- EntranceForNavigation',
        '- FacilitiesAndAmenities',
        '- Vehicles',
        '- Images',
        '- OpeningTimes',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- Operator',
        '- Operator',
        '- Operator',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- ReliabilityScore',
        '- PredictedOccupancy',
        '- RelatedLocations',
        '- Roaming',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- AdHocPaymentMethods',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should handle station with time_zone', () => {
      const station = {
        id: 'station28',
        name: 'Timezone Station',
        time_zone: 'Europe/Berlin',
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**Timezone Station** (charging station ID: _station28_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- Address',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: Not specified km',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- EnergyMix',
        '- EntranceForNavigation',
        '- FacilitiesAndAmenities',
        '- Vehicles',
        '- Images',
        '- OpeningTimes',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- Operator',
        '- Operator',
        '- Operator',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- ReliabilityScore',
        '- PredictedOccupancy',
        '- RelatedLocations',
        '- Roaming',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Europe/Berlin',
        '- AdHocPaymentMethods',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should handle station with missing elevation', () => {
      mockMapAddress.mockReturnValue([]);
      mockMapEnergyMix.mockReturnValue([]);
      mockMapEntranceForNavigation.mockReturnValue([]);
      mockMapFacilitiesAndAmenities.mockReturnValue([]);
      mockMapVehicles.mockReturnValue([]);
      mockMapImages.mockReturnValue([]);
      mockMapOpeningTimes.mockReturnValue([]);
      mockMapOperator.mockReturnValue([]);
      mockMapReliabilityScore.mockReturnValue([]);
      mockMapPredictedOccupancy.mockReturnValue([]);
      mockMapRelatedLocations.mockReturnValue([]);
      mockMapStationRoaming.mockReturnValue([]);
      mockMapAdHocAuthorisationPaymentMethods.mockReturnValue([]);
      mockMapStationEvse.mockReturnValue([]);

      const station = {
        id: 'station29',
        name: 'No Elevation Station',
        elevation: undefined,
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**No Elevation Station** (charging station ID: _station29_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: Not specified km',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should handle station with elevation 0', () => {
      mockMapAddress.mockReturnValue([]);
      mockMapEnergyMix.mockReturnValue([]);
      mockMapEntranceForNavigation.mockReturnValue([]);
      mockMapFacilitiesAndAmenities.mockReturnValue([]);
      mockMapVehicles.mockReturnValue([]);
      mockMapImages.mockReturnValue([]);
      mockMapOpeningTimes.mockReturnValue([]);
      mockMapOperator.mockReturnValue([]);
      mockMapReliabilityScore.mockReturnValue([]);
      mockMapPredictedOccupancy.mockReturnValue([]);
      mockMapRelatedLocations.mockReturnValue([]);
      mockMapStationRoaming.mockReturnValue([]);
      mockMapAdHocAuthorisationPaymentMethods.mockReturnValue([]);
      mockMapStationEvse.mockReturnValue([]);

      const station = {
        id: 'station30',
        name: 'Zero Elevation Station',
        elevation: 0,
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**Zero Elevation Station** (charging station ID: _station30_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: 0 km',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should handle station with negative elevation', () => {
      mockMapAddress.mockReturnValue([]);
      mockMapEnergyMix.mockReturnValue([]);
      mockMapEntranceForNavigation.mockReturnValue([]);
      mockMapFacilitiesAndAmenities.mockReturnValue([]);
      mockMapVehicles.mockReturnValue([]);
      mockMapImages.mockReturnValue([]);
      mockMapOpeningTimes.mockReturnValue([]);
      mockMapOperator.mockReturnValue([]);
      mockMapReliabilityScore.mockReturnValue([]);
      mockMapPredictedOccupancy.mockReturnValue([]);
      mockMapRelatedLocations.mockReturnValue([]);
      mockMapStationRoaming.mockReturnValue([]);
      mockMapAdHocAuthorisationPaymentMethods.mockReturnValue([]);
      mockMapStationEvse.mockReturnValue([]);

      const station = {
        id: 'station31',
        name: 'Below Sea Level Station',
        elevation: -15.5,
      } as any;
      const units = { distanceUnit: 'm', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**Below Sea Level Station** (charging station ID: _station31_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: -15.5 m',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should handle station with positive elevation', () => {
      mockMapAddress.mockReturnValue([]);
      mockMapEnergyMix.mockReturnValue([]);
      mockMapEntranceForNavigation.mockReturnValue([]);
      mockMapFacilitiesAndAmenities.mockReturnValue([]);
      mockMapVehicles.mockReturnValue([]);
      mockMapImages.mockReturnValue([]);
      mockMapOpeningTimes.mockReturnValue([]);
      mockMapOperator.mockReturnValue([]);
      mockMapReliabilityScore.mockReturnValue([]);
      mockMapPredictedOccupancy.mockReturnValue([]);
      mockMapRelatedLocations.mockReturnValue([]);
      mockMapStationRoaming.mockReturnValue([]);
      mockMapAdHocAuthorisationPaymentMethods.mockReturnValue([]);
      mockMapStationEvse.mockReturnValue([]);

      const station = {
        id: 'station32',
        name: 'Mountain Station',
        elevation: 1247.8,
      } as any;
      const units = { distanceUnit: 'ft', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**Mountain Station** (charging station ID: _station32_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: 1247.8 ft',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should handle station with missing last_updated', () => {
      mockMapAddress.mockReturnValue([]);
      mockMapEnergyMix.mockReturnValue([]);
      mockMapEntranceForNavigation.mockReturnValue([]);
      mockMapFacilitiesAndAmenities.mockReturnValue([]);
      mockMapVehicles.mockReturnValue([]);
      mockMapImages.mockReturnValue([]);
      mockMapOpeningTimes.mockReturnValue([]);
      mockMapOperator.mockReturnValue([]);
      mockMapReliabilityScore.mockReturnValue([]);
      mockMapPredictedOccupancy.mockReturnValue([]);
      mockMapRelatedLocations.mockReturnValue([]);
      mockMapStationRoaming.mockReturnValue([]);
      mockMapAdHocAuthorisationPaymentMethods.mockReturnValue([]);
      mockMapStationEvse.mockReturnValue([]);

      const station = {
        id: 'station33',
        name: 'No Last Updated Station',
        last_updated: undefined,
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**No Last Updated Station** (charging station ID: _station33_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: Not specified km',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should handle station with last_updated value', () => {
      mockMapAddress.mockReturnValue([]);
      mockMapEnergyMix.mockReturnValue([]);
      mockMapEntranceForNavigation.mockReturnValue([]);
      mockMapFacilitiesAndAmenities.mockReturnValue([]);
      mockMapVehicles.mockReturnValue([]);
      mockMapImages.mockReturnValue([]);
      mockMapOpeningTimes.mockReturnValue([]);
      mockMapOperator.mockReturnValue([]);
      mockMapReliabilityScore.mockReturnValue([]);
      mockMapPredictedOccupancy.mockReturnValue([]);
      mockMapRelatedLocations.mockReturnValue([]);
      mockMapStationRoaming.mockReturnValue([]);
      mockMapAdHocAuthorisationPaymentMethods.mockReturnValue([]);
      mockMapStationEvse.mockReturnValue([]);

      const station = {
        id: 'station34',
        name: 'Recent Update Station',
        last_updated: '2024-03-15T10:30:00Z',
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**Recent Update Station** (charging station ID: _station34_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: Not specified km',
        '- **Last Updated**: 2024-03-15T10:30:00Z',
        '- **Location Category**: Not specified',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should handle station with missing location_category', () => {
      mockMapAddress.mockReturnValue([]);
      mockMapEnergyMix.mockReturnValue([]);
      mockMapEntranceForNavigation.mockReturnValue([]);
      mockMapFacilitiesAndAmenities.mockReturnValue([]);
      mockMapVehicles.mockReturnValue([]);
      mockMapImages.mockReturnValue([]);
      mockMapOpeningTimes.mockReturnValue([]);
      mockMapOperator.mockReturnValue([]);
      mockMapReliabilityScore.mockReturnValue([]);
      mockMapPredictedOccupancy.mockReturnValue([]);
      mockMapRelatedLocations.mockReturnValue([]);
      mockMapStationRoaming.mockReturnValue([]);
      mockMapAdHocAuthorisationPaymentMethods.mockReturnValue([]);
      mockMapStationEvse.mockReturnValue([]);

      const station = {
        id: 'station35',
        name: 'No Category Station',
        location_category: undefined,
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**No Category Station** (charging station ID: _station35_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: Not specified km',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should handle station with location_category value', () => {
      mockMapAddress.mockReturnValue([]);
      mockMapEnergyMix.mockReturnValue([]);
      mockMapEntranceForNavigation.mockReturnValue([]);
      mockMapFacilitiesAndAmenities.mockReturnValue([]);
      mockMapVehicles.mockReturnValue([]);
      mockMapImages.mockReturnValue([]);
      mockMapOpeningTimes.mockReturnValue([]);
      mockMapOperator.mockReturnValue([]);
      mockMapReliabilityScore.mockReturnValue([]);
      mockMapPredictedOccupancy.mockReturnValue([]);
      mockMapRelatedLocations.mockReturnValue([]);
      mockMapStationRoaming.mockReturnValue([]);
      mockMapAdHocAuthorisationPaymentMethods.mockReturnValue([]);
      mockMapStationEvse.mockReturnValue([]);

      const station = {
        id: 'station36',
        name: 'Urban Station',
        location_category: 'CITY_CENTER',
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**Urban Station** (charging station ID: _station36_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: Not specified km',
        '- **Last Updated**: Not specified',
        '- **Location Category**: CITY_CENTER',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should handle station with missing access_type', () => {
      mockMapAddress.mockReturnValue([]);
      mockMapEnergyMix.mockReturnValue([]);
      mockMapEntranceForNavigation.mockReturnValue([]);
      mockMapFacilitiesAndAmenities.mockReturnValue([]);
      mockMapVehicles.mockReturnValue([]);
      mockMapImages.mockReturnValue([]);
      mockMapOpeningTimes.mockReturnValue([]);
      mockMapOperator.mockReturnValue([]);
      mockMapReliabilityScore.mockReturnValue([]);
      mockMapPredictedOccupancy.mockReturnValue([]);
      mockMapRelatedLocations.mockReturnValue([]);
      mockMapStationRoaming.mockReturnValue([]);
      mockMapAdHocAuthorisationPaymentMethods.mockReturnValue([]);
      mockMapStationEvse.mockReturnValue([]);

      const station = {
        id: 'station37',
        name: 'No Access Type Station',
        access_type: undefined,
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**No Access Type Station** (charging station ID: _station37_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: Not specified km',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should handle station with access_type value', () => {
      mockMapAddress.mockReturnValue([]);
      mockMapEnergyMix.mockReturnValue([]);
      mockMapEntranceForNavigation.mockReturnValue([]);
      mockMapFacilitiesAndAmenities.mockReturnValue([]);
      mockMapVehicles.mockReturnValue([]);
      mockMapImages.mockReturnValue([]);
      mockMapOpeningTimes.mockReturnValue([]);
      mockMapOperator.mockReturnValue([]);
      mockMapReliabilityScore.mockReturnValue([]);
      mockMapPredictedOccupancy.mockReturnValue([]);
      mockMapRelatedLocations.mockReturnValue([]);
      mockMapStationRoaming.mockReturnValue([]);
      mockMapAdHocAuthorisationPaymentMethods.mockReturnValue([]);
      mockMapStationEvse.mockReturnValue([]);

      const station = {
        id: 'station38',
        name: 'Private Station',
        access_type: 'PRIVATE',
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**Private Station** (charging station ID: _station38_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- **Access type**: PRIVATE',
        '- **Coordinates**: []',
        '- **Elevation**: Not specified km',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should handle station with missing support_phone_number', () => {
      mockMapAddress.mockReturnValue([]);
      mockMapEnergyMix.mockReturnValue([]);
      mockMapEntranceForNavigation.mockReturnValue([]);
      mockMapFacilitiesAndAmenities.mockReturnValue([]);
      mockMapVehicles.mockReturnValue([]);
      mockMapImages.mockReturnValue([]);
      mockMapOpeningTimes.mockReturnValue([]);
      mockMapOperator.mockReturnValue([]);
      mockMapReliabilityScore.mockReturnValue([]);
      mockMapPredictedOccupancy.mockReturnValue([]);
      mockMapRelatedLocations.mockReturnValue([]);
      mockMapStationRoaming.mockReturnValue([]);
      mockMapAdHocAuthorisationPaymentMethods.mockReturnValue([]);
      mockMapStationEvse.mockReturnValue([]);

      const station = {
        id: 'station39',
        name: 'No Phone Station',
        support_phone_number: undefined,
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**No Phone Station** (charging station ID: _station39_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: Not specified km',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should handle station with support_phone_number value', () => {
      mockMapAddress.mockReturnValue([]);
      mockMapEnergyMix.mockReturnValue([]);
      mockMapEntranceForNavigation.mockReturnValue([]);
      mockMapFacilitiesAndAmenities.mockReturnValue([]);
      mockMapVehicles.mockReturnValue([]);
      mockMapImages.mockReturnValue([]);
      mockMapOpeningTimes.mockReturnValue([]);
      mockMapOperator.mockReturnValue([]);
      mockMapReliabilityScore.mockReturnValue([]);
      mockMapPredictedOccupancy.mockReturnValue([]);
      mockMapRelatedLocations.mockReturnValue([]);
      mockMapStationRoaming.mockReturnValue([]);
      mockMapAdHocAuthorisationPaymentMethods.mockReturnValue([]);
      mockMapStationEvse.mockReturnValue([]);

      const station = {
        id: 'station40',
        name: 'Phone Support Station',
        support_phone_number: '+31-20-1234567',
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**Phone Support Station** (charging station ID: _station40_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: Not specified km',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- **Support Phone Number**: +31-20-1234567',
        '- **Charging when closed**: No',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should handle station with missing parking_type', () => {
      mockMapAddress.mockReturnValue([]);
      mockMapEnergyMix.mockReturnValue([]);
      mockMapEntranceForNavigation.mockReturnValue([]);
      mockMapFacilitiesAndAmenities.mockReturnValue([]);
      mockMapVehicles.mockReturnValue([]);
      mockMapImages.mockReturnValue([]);
      mockMapOpeningTimes.mockReturnValue([]);
      mockMapOperator.mockReturnValue([]);
      mockMapReliabilityScore.mockReturnValue([]);
      mockMapPredictedOccupancy.mockReturnValue([]);
      mockMapRelatedLocations.mockReturnValue([]);
      mockMapStationRoaming.mockReturnValue([]);
      mockMapAdHocAuthorisationPaymentMethods.mockReturnValue([]);
      mockMapStationEvse.mockReturnValue([]);

      const station = {
        id: 'station41',
        name: 'No Parking Type Station',
        parking_type: undefined,
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**No Parking Type Station** (charging station ID: _station41_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: Not specified km',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should handle station with parking_type value', () => {
      mockMapAddress.mockReturnValue([]);
      mockMapEnergyMix.mockReturnValue([]);
      mockMapEntranceForNavigation.mockReturnValue([]);
      mockMapFacilitiesAndAmenities.mockReturnValue([]);
      mockMapVehicles.mockReturnValue([]);
      mockMapImages.mockReturnValue([]);
      mockMapOpeningTimes.mockReturnValue([]);
      mockMapOperator.mockReturnValue([]);
      mockMapReliabilityScore.mockReturnValue([]);
      mockMapPredictedOccupancy.mockReturnValue([]);
      mockMapRelatedLocations.mockReturnValue([]);
      mockMapStationRoaming.mockReturnValue([]);
      mockMapAdHocAuthorisationPaymentMethods.mockReturnValue([]);
      mockMapStationEvse.mockReturnValue([]);

      const station = {
        id: 'station42',
        name: 'Street Parking Station',
        parking_type: 'ON_STREET',
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**Street Parking Station** (charging station ID: _station42_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: Not specified km',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- **Parking Type**: ON_STREET',
        '- **Realtime**: No',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
    });

    it('should handle station with complex evses containing null values', () => {
      mockMapAddress.mockReturnValue([]);
      mockMapEnergyMix.mockReturnValue([]);
      mockMapEntranceForNavigation.mockReturnValue([]);
      mockMapFacilitiesAndAmenities.mockReturnValue([]);
      mockMapVehicles.mockReturnValue([]);
      mockMapImages.mockReturnValue([]);
      mockMapOpeningTimes.mockReturnValue([]);
      mockMapOperator.mockReturnValue([]);
      mockMapReliabilityScore.mockReturnValue([]);
      mockMapPredictedOccupancy.mockReturnValue([]);
      mockMapRelatedLocations.mockReturnValue([]);
      mockMapStationRoaming.mockReturnValue([]);
      mockMapAdHocAuthorisationPaymentMethods.mockReturnValue([]);
      mockMapStationEvse.mockReturnValue(['- EVSE Details']);

      const station = {
        id: 'station43',
        name: 'Complex EVSEs Station',
        evses: [{ id: 'evse1' }, null, undefined, { id: 'evse2' }],
      } as any;
      const units = { distanceUnit: 'km', weightUnit: 'kg' } as any;

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**Complex EVSEs Station** (charging station ID: _station43_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: Not specified km',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
        '- EVSE Details',
        '- EVSE Details',
        '- EVSE Details',
        '- EVSE Details',
      ]);
      expect(mockMapStationEvse).toHaveBeenCalledTimes(4);
      expect(mockMapStationEvse).toHaveBeenNthCalledWith(1, { evse: { id: 'evse1' }, indent: 1 });
      expect(mockMapStationEvse).toHaveBeenNthCalledWith(2, { evse: undefined, indent: 1 });
      expect(mockMapStationEvse).toHaveBeenNthCalledWith(3, { evse: undefined, indent: 1 });
      expect(mockMapStationEvse).toHaveBeenNthCalledWith(4, { evse: { id: 'evse2' }, indent: 1 });
    });

    it('should handle station with different units for distance and weight', () => {
      mockMapAddress.mockReturnValue([]);
      mockMapEnergyMix.mockReturnValue([]);
      mockMapEntranceForNavigation.mockReturnValue([]);
      mockMapFacilitiesAndAmenities.mockReturnValue([]);
      mockMapVehicles.mockReturnValue([]);
      mockMapImages.mockReturnValue([]);
      mockMapOpeningTimes.mockReturnValue([]);
      mockMapOperator.mockReturnValue([]);
      mockMapReliabilityScore.mockReturnValue([]);
      mockMapPredictedOccupancy.mockReturnValue([]);
      mockMapRelatedLocations.mockReturnValue([]);
      mockMapStationRoaming.mockReturnValue([]);
      mockMapAdHocAuthorisationPaymentMethods.mockReturnValue([]);
      mockMapStationEvse.mockReturnValue([]);

      const station = {
        id: 'station44',
        name: 'Different Units Station',
        elevation: 1000,
      } as any;
      const units = { distanceUnit: 'ft' as any, weightUnit: 'lbs' as any };

      const result = MappingStationUtil.mapStation({ station, units });

      expect(result).toEqual([
        '**Different Units Station** (charging station ID: _station44_) has the following details:',
        '- **Party ID**: Not specified',
        '- **Country Code**: Not specified',
        '- **Access type**: Not specified',
        '- **Coordinates**: []',
        '- **Elevation**: 1000 ft',
        '- **Last Updated**: Not specified',
        '- **Location Category**: Not specified',
        '- **Support Phone Number**: Not specified',
        '- **Charging when closed**: No',
        '- **Parking Type**: Not specified',
        '- **Realtime**: No',
        '- **Maximum charging speed**: Not specified',
        '- **Best availability status**: Not specified',
        '- **Time Zone**: Not specified',
        '- **Charging behavior**: Not specified - No description',
        '- **EVSEs**:',
      ]);
      expect(MappingStationUtil.mapVehicles).toHaveBeenCalledWith({
        vehicleRestrictions: station.vehicle_restrictions,
        heavyVehiclesProperties: station.heavy_vehicles_properties,
        heavyVehiclesRestrictions: station.heavy_vehicles_restrictions,
        units,
        indent: 0,
      });
    });
  });

  describe('mapReliabilityScore', () => {
    it('should return an empty array if reliability_score is undefined', () => {
      const result = MappingStationUtil.mapReliabilityScore({ reliability_score: undefined });
      expect(result).toEqual([]);
    });

    it('should return an empty array if reliability_score is null', () => {
      const result = MappingStationUtil.mapReliabilityScore({ reliability_score: null as any });
      expect(result).toEqual([]);
    });

    it('should return formatted string for reliability_score 0', () => {
      const result = MappingStationUtil.mapReliabilityScore({ reliability_score: 0 });
      expect(result).toEqual(['- **Reliability Score**: 0 of 5 (0%)']);
    });

    it('should return formatted string for reliability_score 2.5', () => {
      const result = MappingStationUtil.mapReliabilityScore({ reliability_score: 2.5 });
      expect(result).toEqual(['- **Reliability Score**: 2.5 of 5 (50%)']);
    });

    it('should return formatted string for reliability_score 5', () => {
      const result = MappingStationUtil.mapReliabilityScore({ reliability_score: 5 });
      expect(result).toEqual(['- **Reliability Score**: 5 of 5 (100%)']);
    });

    it('should apply indentation based on indent parameter', () => {
      const result = MappingStationUtil.mapReliabilityScore({ reliability_score: 4, indent: 2 });
      expect(result).toEqual(['\t\t- **Reliability Score**: 4 of 5 (80%)']);
    });
  });

  describe('mapEntranceForNavigation', () => {
    it('should return an empty array if entranceForNavigation is undefined', () => {
      const result = MappingStationUtil.mapEntranceForNavigation({
        entranceForNavigation: undefined as any,
        indent: 0,
      });
      expect(result).toEqual([]);
    });

    it('should return an empty array if entranceForNavigation is null', () => {
      const result = MappingStationUtil.mapEntranceForNavigation({
        entranceForNavigation: null as any,
        indent: 0,
      });
      expect(result).toEqual([]);
    });

    it('should return an empty array if entranceForNavigation is an empty array', () => {
      const result = MappingStationUtil.mapEntranceForNavigation({
        entranceForNavigation: [],
        indent: 0,
      });
      expect(result).toEqual([]);
    });

    it('should skip entrance if all required fields are missing', () => {
      const entranceForNavigation = [
        { name: undefined, longitude: undefined, latitude: undefined },
        { name: null, longitude: null, latitude: null },
      ] as any;
      const result = MappingStationUtil.mapEntranceForNavigation({
        entranceForNavigation,
        indent: 0,
      });
      expect(result).toEqual([]);
    });

    it('should include entrance with name, longitude, and latitude', () => {
      const entranceForNavigation: OCPIAdditionalGeoLocation[] = [
        { name: { text: 'Main Entrance' }, longitude: '4.9', latitude: '52.3' },
      ];
      const result = MappingStationUtil.mapEntranceForNavigation({
        entranceForNavigation,
        indent: 0,
      });
      expect(result).toEqual([
        '- **Entrance for Navigation**:',
        '\t- **Main Entrance**: [4.9, 52.3]',
      ]);
    });

    it('should include entrance with only longitude and latitude', () => {
      const entranceForNavigation: OCPIAdditionalGeoLocation[] = [
        { longitude: '5.1', latitude: '53.2' },
      ];
      const result = MappingStationUtil.mapEntranceForNavigation({
        entranceForNavigation,
        indent: 0,
      });
      expect(result).toEqual(['- **Entrance for Navigation**:', '\t- ****: [5.1, 53.2]']);
    });

    it('should include entrance with only name and longitude', () => {
      const entranceForNavigation: OCPIAdditionalGeoLocation[] = [
        { name: { text: 'Side Entrance' }, longitude: '6.2' },
      ];
      const result = MappingStationUtil.mapEntranceForNavigation({
        entranceForNavigation,
        indent: 0,
      });
      expect(result).toEqual([
        '- **Entrance for Navigation**:',
        '\t- **Side Entrance**: [6.2, undefined]',
      ]);
    });

    it('should include entrance with only name and latitude', () => {
      const entranceForNavigation: OCPIAdditionalGeoLocation[] = [
        { name: { text: 'Back Entrance' }, latitude: '51.1' },
      ];
      const result = MappingStationUtil.mapEntranceForNavigation({ entranceForNavigation });
      expect(result).toEqual([
        '- **Entrance for Navigation**:',
        '\t- **Back Entrance**: [undefined, 51.1]',
      ]);
    });

    it('should apply indentation based on indent parameter', () => {
      const entranceForNavigation: OCPIAdditionalGeoLocation[] = [
        { name: { text: 'Indented Entrance' }, longitude: '7.7', latitude: '54.4' },
      ];
      const result = MappingStationUtil.mapEntranceForNavigation({
        entranceForNavigation,
        indent: 2,
      });
      expect(result).toEqual([
        '\t\t- **Entrance for Navigation**:',
        '\t\t\t- **Indented Entrance**: [7.7, 54.4]',
      ]);
    });

    it('should handle multiple valid entrances and skip invalid ones', () => {
      const entranceForNavigation = [
        { name: { text: 'First' }, longitude: 1, latitude: 2 },
        { name: null, longitude: null, latitude: null },
        { name: { text: 'Second' }, longitude: 3, latitude: 4 },
        { longitude: 5, latitude: 6 },
        { name: undefined, longitude: undefined, latitude: undefined },
      ] as any;
      const result = MappingStationUtil.mapEntranceForNavigation({
        entranceForNavigation,
        indent: 1,
      });
      expect(result).toEqual([
        '\t- **Entrance for Navigation**:',
        '\t\t- **First**: [1, 2]',
        '\t\t- **Second**: [3, 4]',
        '\t\t- ****: [5, 6]',
      ]);
    });
  });

  describe('mapVehicles', () => {
    const units = { distanceUnit: 'm', weightUnit: 'kg' } as any;

    it('should return an empty array if all arguments are undefined', () => {
      const result = MappingStationUtil.mapVehicles({
        vehicleRestrictions: undefined,
        heavyVehiclesProperties: undefined,
        heavyVehiclesRestrictions: undefined,
        units,
      });
      expect(result).toEqual([]);
    });

    it('should format heavyVehiclesProperties correctly', () => {
      const heavyVehiclesProperties: StationHeavyVehiclesProperties = {
        allows_dangerous_goods: true,
        allows_overnight_parking: false,
        allows_rigid_vehicles: true,
        is_dedicated: false,
        is_drive_through: true,
        is_trailer_accessible: false,
        facilities: [
          HeavyVehiclesFacility.TRUCK_DEALERSHIP,
          HeavyVehiclesFacility.SECURE_TRUCK_PARKING,
        ],
      };
      const result = MappingStationUtil.mapVehicles({
        vehicleRestrictions: undefined,
        heavyVehiclesProperties,
        heavyVehiclesRestrictions: undefined,
        units,
      });
      expect(result).toEqual([
        '- **Heavy Vehicles Properties**:',
        '\t- Allows Dangerous Goods',
        '\t- Does not allow Overnight Parking',
        '\t- Allows Rigid Vehicles',
        '\t- Is not dedicated',
        '\t- Is drive through',
        '\t- Is not trailer accessible',
        '\t- **Facilities**: TRUCK_DEALERSHIP, SECURE_TRUCK_PARKING',
      ]);
    });

    it('should format heavyVehiclesRestrictions correctly', () => {
      const heavyVehiclesRestrictions: StationHeavyVehiclesRestrictions = {
        allowed_types_EU: [HeavyVehiclesEUType.N1, HeavyVehiclesEUType.N2],
        height: 3.5,
        width: 2.5,
        length: 12,
        mass: 10000,
      };
      const result = MappingStationUtil.mapVehicles({
        vehicleRestrictions: undefined,
        heavyVehiclesProperties: undefined,
        heavyVehiclesRestrictions,
        units,
      });
      expect(result).toEqual([
        '- **Heavy Vehicles Restrictions**:',
        '\t- **European category**: N1, N2',
        '\t- **Height**: 3.5 m',
        '\t- **Width**: 2.5 m',
        '\t- **Length**: 12 m',
        '\t- **Weight**: 10000 kg',
      ]);
    });

    it('should format vehicleRestrictions correctly', () => {
      const vehicleRestrictions = {
        height: 2.1,
        mass: 2000,
        length: 4.5,
        width: 1.8,
      };
      const result = MappingStationUtil.mapVehicles({
        vehicleRestrictions,
        heavyVehiclesProperties: undefined,
        heavyVehiclesRestrictions: undefined,
        units,
      });
      expect(result).toEqual([
        //
        '- **Vehicle Restrictions**:',
        '\t- **Height**: 2.1 m',
        '\t- **Weight**: 2000 kg',
        '\t- **Length**: 4.5 m',
        '\t- **Width**: 1.8 m',
      ]);
    });

    it('should combine all sections if all data is present', () => {
      const vehicleRestrictions = {
        height: 2,
        mass: 1500,
        length: 4,
        width: 1.7,
      };
      const heavyVehiclesProperties: StationHeavyVehiclesProperties = {
        allows_dangerous_goods: false,
        allows_overnight_parking: true,
        allows_rigid_vehicles: false,
        is_dedicated: true,
        is_drive_through: false,
        is_trailer_accessible: true,
        facilities: [HeavyVehiclesFacility.SECURE_TRUCK_PARKING],
      };
      const heavyVehiclesRestrictions: StationHeavyVehiclesRestrictions = {
        allowed_types_EU: [HeavyVehiclesEUType.N3],
        height: 4,
        width: 2.6,
        length: 13,
        mass: 12000,
      };
      const result = MappingStationUtil.mapVehicles({
        vehicleRestrictions,
        heavyVehiclesProperties,
        heavyVehiclesRestrictions,
        units,
      });
      expect(result).toEqual([
        '- **Heavy Vehicles Properties**:',
        '\t- Does not allow Dangerous Goods',
        '\t- Allows Overnight Parking',
        '\t- Does not allow Rigid Vehicles',
        '\t- Is dedicated',
        '\t- Is not drive through',
        '\t- Is trailer accessible',
        '\t- **Facilities**: SECURE_TRUCK_PARKING',
        '- **Heavy Vehicles Restrictions**:',
        '\t- **European category**: N3',
        '\t- **Height**: 4 m',
        '\t- **Width**: 2.6 m',
        '\t- **Length**: 13 m',
        '\t- **Weight**: 12000 kg',
        '- **Vehicle Restrictions**:',
        '\t- **Height**: 2 m',
        '\t- **Weight**: 1500 kg',
        '\t- **Length**: 4 m',
        '\t- **Width**: 1.7 m',
      ]);
    });

    it('should apply indentation based on indent parameter', () => {
      const heavyVehiclesProperties: StationHeavyVehiclesProperties = {
        allows_dangerous_goods: true,
        allows_overnight_parking: false,
        allows_rigid_vehicles: true,
        is_dedicated: false,
        is_drive_through: true,
        is_trailer_accessible: false,
        facilities: [HeavyVehiclesFacility.SECURE_TRUCK_PARKING],
      };
      const result = MappingStationUtil.mapVehicles({
        vehicleRestrictions: undefined,
        heavyVehiclesProperties,
        heavyVehiclesRestrictions: undefined,
        units,
        indent: 2,
      });
      expect(result).toEqual([
        '\t\t- **Heavy Vehicles Properties**:',
        '\t\t\t- Allows Dangerous Goods',
        '\t\t\t- Does not allow Overnight Parking',
        '\t\t\t- Allows Rigid Vehicles',
        '\t\t\t- Is not dedicated',
        '\t\t\t- Is drive through',
        '\t\t\t- Is not trailer accessible',
        '\t\t\t- **Facilities**: SECURE_TRUCK_PARKING',
      ]);
    });

    it('should not include facilities if facilities array is empty or undefined', () => {
      const heavyVehiclesProperties = {
        allows_dangerous_goods: false,
        allows_overnight_parking: false,
        allows_rigid_vehicles: false,
        is_dedicated: false,
        is_drive_through: false,
        is_trailer_accessible: false,
        facilities: [],
      };
      const result = MappingStationUtil.mapVehicles({
        vehicleRestrictions: undefined,
        heavyVehiclesProperties,
        heavyVehiclesRestrictions: undefined,
        units,
      });
      expect(result).toEqual([
        '- **Heavy Vehicles Properties**:',
        '\t- Does not allow Dangerous Goods',
        '\t- Does not allow Overnight Parking',
        '\t- Does not allow Rigid Vehicles',
        '\t- Is not dedicated',
        '\t- Is not drive through',
        '\t- Is not trailer accessible',
      ]);
    });

    it('should not include heavyVehiclesRestrictions section if all fields are missing', () => {
      const heavyVehiclesRestrictions = {};
      const result = MappingStationUtil.mapVehicles({
        vehicleRestrictions: undefined,
        heavyVehiclesProperties: undefined,
        heavyVehiclesRestrictions,
        units,
      });
      expect(result).toEqual([]);
    });

    it('should not include vehicleRestrictions section if all fields are missing', () => {
      const vehicleRestrictions = {};
      const result = MappingStationUtil.mapVehicles({
        vehicleRestrictions,
        heavyVehiclesProperties: undefined,
        heavyVehiclesRestrictions: undefined,
        units,
      });
      expect(result).toEqual([]);
    });

    it('should include only height if only height is present in vehicleRestrictions', () => {
      const vehicleRestrictions = { height: 2.5 };
      const result = MappingStationUtil.mapVehicles({
        vehicleRestrictions,
        heavyVehiclesProperties: undefined,
        heavyVehiclesRestrictions: undefined,
        units,
      });
      expect(result).toEqual(['- **Vehicle Restrictions**:', '\t- **Height**: 2.5 m']);
    });

    it('should include only mass if only mass is present in vehicleRestrictions', () => {
      const vehicleRestrictions = { mass: 1800 };
      const result = MappingStationUtil.mapVehicles({
        vehicleRestrictions,
        heavyVehiclesProperties: undefined,
        heavyVehiclesRestrictions: undefined,
        units,
      });
      expect(result).toEqual(['- **Vehicle Restrictions**:', '\t- **Weight**: 1800 kg']);
    });

    it('should include only length if only length is present in vehicleRestrictions', () => {
      const vehicleRestrictions = { length: 4.2 };
      const result = MappingStationUtil.mapVehicles({
        vehicleRestrictions,
        heavyVehiclesProperties: undefined,
        heavyVehiclesRestrictions: undefined,
        units,
      });
      expect(result).toEqual(['- **Vehicle Restrictions**:', '\t- **Length**: 4.2 m']);
    });

    it('should include only width if only width is present in vehicleRestrictions', () => {
      const vehicleRestrictions = { width: 1.9 };
      const result = MappingStationUtil.mapVehicles({
        vehicleRestrictions,
        heavyVehiclesProperties: undefined,
        heavyVehiclesRestrictions: undefined,
        units,
      });
      expect(result).toEqual(['- **Vehicle Restrictions**:', '\t- **Width**: 1.9 m']);
    });

    it('should include all fields in correct order if all present in vehicleRestrictions', () => {
      const vehicleRestrictions = { height: 2, length: 4, mass: 1500, width: 1.7 };
      const result = MappingStationUtil.mapVehicles({
        vehicleRestrictions,
        heavyVehiclesProperties: undefined,
        heavyVehiclesRestrictions: undefined,
        units,
      });
      expect(result).toEqual([
        '- **Vehicle Restrictions**:',
        '\t- **Height**: 2 m',
        '\t- **Weight**: 1500 kg',
        '\t- **Length**: 4 m',
        '\t- **Width**: 1.7 m',
      ]);
    });

    it('should handle null and undefined values in vehicleRestrictions', () => {
      const vehicleRestrictions = { height: null, length: undefined, mass: null, width: undefined };
      const result = MappingStationUtil.mapVehicles({
        vehicleRestrictions,
        heavyVehiclesProperties: undefined,
        heavyVehiclesRestrictions: undefined,
        units,
      });
      expect(result).toEqual([]);
    });

    it('should handle zero values in vehicleRestrictions', () => {
      const vehicleRestrictions = { height: 0, length: 0, mass: 0, width: 0 };
      const result = MappingStationUtil.mapVehicles({
        vehicleRestrictions,
        heavyVehiclesProperties: undefined,
        heavyVehiclesRestrictions: undefined,
        units,
      });
      expect(result).toEqual([
        '- **Vehicle Restrictions**:',
        '\t- **Height**: 0 m',
        '\t- **Weight**: 0 kg',
        '\t- **Length**: 0 m',
        '\t- **Width**: 0 m',
      ]);
    });

    it('should handle zero values in heavyVehiclesRestrictions', () => {
      const heavyVehiclesRestrictions = {
        height: 0,
        width: 0,
        length: 0,
        mass: 0,
        allowed_types_EU: [],
      };
      const result = MappingStationUtil.mapVehicles({
        vehicleRestrictions: undefined,
        heavyVehiclesProperties: undefined,
        heavyVehiclesRestrictions,
        units,
      });
      expect(result).toEqual([
        '- **Heavy Vehicles Restrictions**:',
        '\t- **Height**: 0 m',
        '\t- **Width**: 0 m',
        '\t- **Length**: 0 m',
        '\t- **Weight**: 0 kg',
      ]);
    });

    it('should handle zero values in heavyVehiclesProperties', () => {
      const heavyVehiclesProperties = {
        allows_dangerous_goods: false,
        allows_overnight_parking: false,
        allows_rigid_vehicles: false,
        is_dedicated: false,
        is_drive_through: false,
        is_trailer_accessible: false,
        facilities: [],
      };
      const result = MappingStationUtil.mapVehicles({
        vehicleRestrictions: undefined,
        heavyVehiclesProperties,
        heavyVehiclesRestrictions: undefined,
        units,
      });
      expect(result).toEqual([
        '- **Heavy Vehicles Properties**:',
        '\t- Does not allow Dangerous Goods',
        '\t- Does not allow Overnight Parking',
        '\t- Does not allow Rigid Vehicles',
        '\t- Is not dedicated',
        '\t- Is not drive through',
        '\t- Is not trailer accessible',
      ]);
    });

    it('should handle allowed_types_EU as empty array in heavyVehiclesRestrictions', () => {
      const heavyVehiclesRestrictions = { allowed_types_EU: [] };
      const result = MappingStationUtil.mapVehicles({
        vehicleRestrictions: undefined,
        heavyVehiclesProperties: undefined,
        heavyVehiclesRestrictions,
        units,
      });
      expect(result).toEqual([]);
    });

    it('should handle allowed_types_EU as undefined in heavyVehiclesRestrictions', () => {
      const heavyVehiclesRestrictions = {};
      const result = MappingStationUtil.mapVehicles({
        vehicleRestrictions: undefined,
        heavyVehiclesProperties: undefined,
        heavyVehiclesRestrictions,
        units,
      });
      expect(result).toEqual([]);
    });

    it('should handle facilities as undefined in heavyVehiclesProperties', () => {
      const heavyVehiclesProperties = {
        allows_dangerous_goods: true,
        allows_overnight_parking: true,
        allows_rigid_vehicles: true,
        is_dedicated: true,
        is_drive_through: true,
        is_trailer_accessible: true,
        facilities: undefined,
      };
      const result = MappingStationUtil.mapVehicles({
        vehicleRestrictions: undefined,
        heavyVehiclesProperties,
        heavyVehiclesRestrictions: undefined,
        units,
      });
      expect(result).toEqual([
        '- **Heavy Vehicles Properties**:',
        '\t- Allows Dangerous Goods',
        '\t- Allows Overnight Parking',
        '\t- Allows Rigid Vehicles',
        '\t- Is dedicated',
        '\t- Is drive through',
        '\t- Is trailer accessible',
      ]);
    });

    it('should handle missing units gracefully', () => {
      const vehicleRestrictions = { height: 2.1, mass: 2000, length: 4.5, width: 1.8 };
      const result = MappingStationUtil.mapVehicles({
        vehicleRestrictions,
        heavyVehiclesProperties: undefined,
        heavyVehiclesRestrictions: undefined,
        units: { distanceUnit: undefined, weightUnit: undefined } as any,
      });
      expect(result).toEqual([
        '- **Vehicle Restrictions**:',
        '\t- **Height**: 2.1 undefined',
        '\t- **Weight**: 2000 undefined',
        '\t- **Length**: 4.5 undefined',
        '\t- **Width**: 1.8 undefined',
      ]);
    });
  });

  describe('mapFacilitiesAndAmenities', () => {
    it('should return an empty array if both facilities and amenities are undefined', () => {
      const result = MappingStationUtil.mapFacilitiesAndAmenities({
        facilities: undefined,
        amenities: undefined,
      });
      expect(result).toEqual([]);
    });

    it('should return an empty array if both facilities and amenities are empty', () => {
      const result = MappingStationUtil.mapFacilitiesAndAmenities({
        facilities: [],
        amenities: {},
      });
      expect(result).toEqual([]);
    });

    it('should return only facilities if amenities are undefined', () => {
      const result = MappingStationUtil.mapFacilitiesAndAmenities({
        facilities: [OCPIFacility.WIFI, OCPIFacility.AIRPORT],
        amenities: undefined,
      });
      expect(result).toEqual(['- **Facilities**: WIFI, AIRPORT']);
    });

    it('should return only facilities if amenities are empty', () => {
      const result = MappingStationUtil.mapFacilitiesAndAmenities({
        facilities: [OCPIFacility.PARKING_LOT],
        amenities: {},
      });
      expect(result).toEqual(['- **Facilities**: PARKING_LOT']);
    });

    it('should return only amenities if facilities are undefined', () => {
      const amenities = { toilet: 2, shower: 1 };
      const result = MappingStationUtil.mapFacilitiesAndAmenities({
        facilities: undefined,
        amenities,
      });
      expect(result).toEqual(['- **Amenities**:', '\t- 2 toilets', '\t- 1 showers']);
    });

    it('should return only amenities if facilities are empty', () => {
      const amenities = { wifi: 1 };
      const result = MappingStationUtil.mapFacilitiesAndAmenities({ facilities: [], amenities });
      expect(result).toEqual(['- **Amenities**:', '\t- 1 wifis']);
    });

    it('should return both facilities and amenities if both are present', () => {
      const amenities = { toilet: 3, shower: 2 };
      const result = MappingStationUtil.mapFacilitiesAndAmenities({
        facilities: [OCPIFacility.WIFI, OCPIFacility.PARKING_LOT],
        amenities,
      });
      expect(result).toEqual([
        '- **Facilities**: WIFI, PARKING_LOT',
        '- **Amenities**:',
        '\t- 3 toilets',
        '\t- 2 showers',
      ]);
    });

    it('should apply indentation based on indent parameter', () => {
      const amenities = { toilet: 1 };
      const result = MappingStationUtil.mapFacilitiesAndAmenities({
        facilities: [OCPIFacility.WIFI],
        amenities,
        indent: 2,
      });
      expect(result).toEqual([
        '\t\t- **Facilities**: WIFI',
        '\t\t- **Amenities**:',
        '\t\t\t- 1 toilets',
      ]);
    });
  });

  describe('mapPredictedOccupancy', () => {
    beforeEach(() => {
      jest.spyOn(MappingUtil, 'mapWeekday').mockImplementation(w => `Weekday${w}`);
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('should return an empty array if predictedOccupancy is undefined', () => {
      const result = MappingStationUtil.mapPredictedOccupancy({ predictedOccupancy: undefined });
      expect(result).toEqual([]);
    });

    it('should return an empty array if predictedOccupancy is null', () => {
      const result = MappingStationUtil.mapPredictedOccupancy({ predictedOccupancy: null as any });
      expect(result).toEqual([]);
    });

    it('should return an empty array if predictedOccupancy is an empty array', () => {
      const result = MappingStationUtil.mapPredictedOccupancy({ predictedOccupancy: [] });
      expect(result).toEqual([]);
    });

    it('should return formatted string for a single predicted occupancy', () => {
      const predictedOccupancy = [
        {
          weekday: 1,
          period_begin: '08:00',
          period_end: '10:00',
          occupancy: 7.5,
        },
      ];
      const result = MappingStationUtil.mapPredictedOccupancy({ predictedOccupancy, indent: 0 });
      expect(result).toEqual([
        '- **Predicted occupancy**:',
        '\t- Weekday1 between 08:00 and 10:00 will be a predicted occupancy of 75%',
      ]);
    });

    it('should handle missing period_begin and period_end', () => {
      const predictedOccupancy = [
        {
          weekday: 2,
          occupancy: 5,
        },
      ];
      const result = MappingStationUtil.mapPredictedOccupancy({ predictedOccupancy, indent: 0 });
      expect(result).toEqual([
        '- **Predicted occupancy**:',
        '\t- Weekday2 between  and  will be a predicted occupancy of 50%',
      ]);
    });

    it('should handle missing occupancy (should default to 0)', () => {
      const predictedOccupancy = [
        {
          weekday: 3,
          period_begin: '12:00',
          period_end: '14:00',
        },
      ];
      const result = MappingStationUtil.mapPredictedOccupancy({ predictedOccupancy, indent: 0 });
      expect(result).toEqual([
        '- **Predicted occupancy**:',
        '\t- Weekday3 between 12:00 and 14:00 will be a predicted occupancy of 0%',
      ]);
    });

    it('should handle multiple predicted occupancy entries', () => {
      const predictedOccupancy = [
        {
          weekday: 1,
          period_begin: '08:00',
          period_end: '10:00',
          occupancy: 7.5,
        },
        {
          weekday: 2,
          period_begin: '10:00',
          period_end: '12:00',
          occupancy: 2.5,
        },
      ];
      const result = MappingStationUtil.mapPredictedOccupancy({ predictedOccupancy, indent: 1 });
      expect(result).toEqual([
        '\t- **Predicted occupancy**:',
        '\t\t- Weekday1 between 08:00 and 10:00 will be a predicted occupancy of 75%',
        '\t\t- Weekday2 between 10:00 and 12:00 will be a predicted occupancy of 25%',
      ]);
    });

    it('should handle zero occupancy', () => {
      const predictedOccupancy = [
        {
          weekday: 4,
          period_begin: '14:00',
          period_end: '16:00',
          occupancy: 0,
        },
      ];
      const result = MappingStationUtil.mapPredictedOccupancy({ predictedOccupancy, indent: 0 });
      expect(result).toEqual([
        '- **Predicted occupancy**:',
        '\t- Weekday4 between 14:00 and 16:00 will be a predicted occupancy of 0%',
      ]);
    });

    it('should apply indentation based on indent parameter', () => {
      const predictedOccupancy = [
        {
          weekday: 5,
          period_begin: '18:00',
          period_end: '20:00',
          occupancy: 10,
        },
      ];
      const result = MappingStationUtil.mapPredictedOccupancy({ predictedOccupancy, indent: 2 });
      expect(result).toEqual([
        '\t\t- **Predicted occupancy**:',
        '\t\t\t- Weekday5 between 18:00 and 20:00 will be a predicted occupancy of 100%',
      ]);
    });

    it('should handle missing weekday', () => {
      const predictedOccupancy = [
        {
          period_begin: '09:00',
          period_end: '11:00',
          occupancy: 5,
        },
      ];
      const result = MappingStationUtil.mapPredictedOccupancy({ predictedOccupancy, indent: 0 });
      expect(result).toEqual([
        '- **Predicted occupancy**:',
        '\t- Weekdayundefined between 09:00 and 11:00 will be a predicted occupancy of 50%',
      ]);
    });
  });

  describe('mapRelatedLocations', () => {
    it('should return an empty array if relatedLocations is undefined', () => {
      const result = MappingStationUtil.mapRelatedLocations({ relatedLocations: undefined });
      expect(result).toEqual([]);
    });

    it('should return an empty array if relatedLocations is null', () => {
      const result = MappingStationUtil.mapRelatedLocations({ relatedLocations: null as any });
      expect(result).toEqual([]);
    });

    it('should return an empty array if relatedLocations is an empty array', () => {
      const result = MappingStationUtil.mapRelatedLocations({ relatedLocations: [] });
      expect(result).toEqual([]);
    });

    it('should skip locations if all required fields are missing', () => {
      const relatedLocations = [
        { name: undefined, latitude: undefined, longitude: undefined },
        { name: null, latitude: null, longitude: null },
      ] as any;
      const result = MappingStationUtil.mapRelatedLocations({ relatedLocations });
      expect(result).toEqual([]);
    });

    it('should include location with name, latitude, and longitude', () => {
      const relatedLocations: Maybe<Array<Maybe<OCPIAdditionalGeoLocation>>> = [
        { name: { text: 'Parking Lot' }, latitude: '52.3', longitude: '4.9' },
      ];
      const result = MappingStationUtil.mapRelatedLocations({ relatedLocations });
      expect(result).toEqual(['- **Related locations**:', '\t- Parking Lot [52.3, 4.9]']);
    });

    it('should include location with only name and latitude', () => {
      const relatedLocations: Maybe<Array<Maybe<OCPIAdditionalGeoLocation>>> = [
        { name: { text: 'Only Lat' }, latitude: '51.1' },
      ];
      const result = MappingStationUtil.mapRelatedLocations({ relatedLocations });
      expect(result).toEqual(['- **Related locations**:', '\t- Only Lat [51.1, undefined]']);
    });

    it('should include location with only name and longitude', () => {
      const relatedLocations: Maybe<Array<Maybe<OCPIAdditionalGeoLocation>>> = [
        { name: { text: 'Only Long' }, longitude: '6.2' },
      ];
      const result = MappingStationUtil.mapRelatedLocations({ relatedLocations });
      expect(result).toEqual(['- **Related locations**:', '\t- Only Long [undefined, 6.2]']);
    });

    it('should include location with only latitude and longitude', () => {
      const relatedLocations: Maybe<Array<Maybe<OCPIAdditionalGeoLocation>>> = [
        { latitude: '53.2', longitude: '5.1', name: { text: undefined } },
      ];
      const result = MappingStationUtil.mapRelatedLocations({ relatedLocations });
      expect(result).toEqual(['- **Related locations**:', '\t-  [53.2, 5.1]']);
    });

    it('should apply indentation based on indent parameter', () => {
      const relatedLocations: Maybe<Array<Maybe<OCPIAdditionalGeoLocation>>> = [
        { name: { text: 'Indented Location' }, latitude: '54.4', longitude: '7.7' },
      ];
      const result = MappingStationUtil.mapRelatedLocations({ relatedLocations, indent: 2 });
      expect(result).toEqual([
        '\t\t- **Related locations**:',
        '\t\t\t- Indented Location [54.4, 7.7]',
      ]);
    });

    it('should handle multiple valid and invalid locations', () => {
      const relatedLocations = [
        { name: { text: 'First' }, latitude: 1, longitude: 2 },
        { name: null, latitude: null, longitude: null },
        { name: { text: 'Second' }, latitude: 3, longitude: 4 },
        { latitude: 5, longitude: 6 },
        { name: undefined, latitude: undefined, longitude: undefined },
      ] as any;
      const result = MappingStationUtil.mapRelatedLocations({ relatedLocations, indent: 1 });
      expect(result).toEqual([
        //
        '\t- **Related locations**:',
        '\t\t- First [1, 2]',
        '\t\t- Second [3, 4]',
        '\t\t-  [5, 6]',
      ]);
    });
  });

  describe('mapStationRoaming', () => {
    it('should return an empty array if roaming is undefined', () => {
      const result = MappingStationUtil.mapStationRoaming({ roaming: undefined });
      expect(result).toEqual([]);
    });

    it('should return an empty array if roaming is null', () => {
      const result = MappingStationUtil.mapStationRoaming({ roaming: null as any });
      expect(result).toEqual([]);
    });

    it('should return an empty array if roaming is an empty array', () => {
      const result = MappingStationUtil.mapStationRoaming({ roaming: [] });
      expect(result).toEqual([]);
    });

    it('should return formatted roaming details for a single roaming entry', () => {
      const roaming = [
        {
          partner_id: 'partner1',
          emsp: 'emsp1',
          card: 'card1',
          android_app_link: 'android1',
          ios_app_link: 'ios1',
        },
      ];
      const result = MappingStationUtil.mapStationRoaming({ roaming, indent: 0 });
      expect(result).toEqual([
        '- **Roaming**:',
        [
          '\t- **Partner ID**: partner1',
          '\t\t- **EMSP**: emsp1',
          '\t\t- **Card**: card1',
          '\t\t- **Android App Link**: android1',
          '\t\t- **iOS App Link**: ios1',
        ].join('\n'),
      ]);
    });

    it('should handle missing optional fields in roaming entry', () => {
      const roaming = [
        {
          partner_id: undefined,
          emsp: undefined,
          card: undefined,
          android_app_link: undefined,
          ios_app_link: undefined,
        },
      ];
      const result = MappingStationUtil.mapStationRoaming({ roaming, indent: 0 });
      expect(result).toEqual([
        '- **Roaming**:',
        [
          '\t- **Partner ID**: Not specified',
          '\t\t- **EMSP**: Not specified',
          '\t\t- **Card**: Not specified',
          '\t\t- **Android App Link**: Not specified',
          '\t\t- **iOS App Link**: Not specified',
        ].join('\n'),
      ]);
    });

    it('should handle multiple roaming entries', () => {
      const roaming = [
        {
          partner_id: 'partner1',
          emsp: 'emsp1',
          card: 'card1',
          android_app_link: 'android1',
          ios_app_link: 'ios1',
        },
        {
          partner_id: 'partner2',
          emsp: 'emsp2',
          card: 'card2',
          android_app_link: 'android2',
          ios_app_link: 'ios2',
        },
      ];
      const result = MappingStationUtil.mapStationRoaming({ roaming, indent: 1 });
      expect(result).toEqual([
        '\t- **Roaming**:',
        [
          '\t\t- **Partner ID**: partner1',
          '\t\t\t- **EMSP**: emsp1',
          '\t\t\t- **Card**: card1',
          '\t\t\t- **Android App Link**: android1',
          '\t\t\t- **iOS App Link**: ios1',
        ].join('\n'),
        [
          '\t\t- **Partner ID**: partner2',
          '\t\t\t- **EMSP**: emsp2',
          '\t\t\t- **Card**: card2',
          '\t\t\t- **Android App Link**: android2',
          '\t\t\t- **iOS App Link**: ios2',
        ].join('\n'),
      ]);
    });

    it('should apply indentation based on indent parameter', () => {
      const roaming = [
        {
          partner_id: 'partnerX',
          emsp: 'emspX',
          card: 'cardX',
          android_app_link: 'androidX',
          ios_app_link: 'iosX',
        },
      ];
      const result = MappingStationUtil.mapStationRoaming({ roaming, indent: 2 });
      expect(result).toEqual([
        '\t\t- **Roaming**:',
        [
          '\t\t\t- **Partner ID**: partnerX',
          '\t\t\t\t- **EMSP**: emspX',
          '\t\t\t\t- **Card**: cardX',
          '\t\t\t\t- **Android App Link**: androidX',
          '\t\t\t\t- **iOS App Link**: iosX',
        ].join('\n'),
      ]);
    });
  });

  describe('mapAdHocAuthorisationPaymentMethods', () => {
    it('should return an empty array if adhocAuthorisationPaymentMethods is undefined', () => {
      const result = MappingStationUtil.mapAdHocAuthorisationPaymentMethods({
        adhocAuthorisationPaymentMethods: undefined,
      });
      expect(result).toEqual([]);
    });

    it('should return an empty array if adhocAuthorisationPaymentMethods is null', () => {
      const result = MappingStationUtil.mapAdHocAuthorisationPaymentMethods({
        adhocAuthorisationPaymentMethods: null as any,
      });
      expect(result).toEqual([]);
    });

    it('should return an empty array if adhocAuthorisationPaymentMethods is an empty array', () => {
      const result = MappingStationUtil.mapAdHocAuthorisationPaymentMethods({
        adhocAuthorisationPaymentMethods: [],
      });
      expect(result).toEqual([]);
    });

    it('should return formatted string for a single payment method', () => {
      const result = MappingStationUtil.mapAdHocAuthorisationPaymentMethods({
        adhocAuthorisationPaymentMethods: ['CASH' as any],
        indent: 0,
      });
      expect(result).toEqual(['- **Adhoc authorisation payment methods**:', '\t- CASH']);
    });

    it('should return formatted strings for multiple payment methods', () => {
      const result = MappingStationUtil.mapAdHocAuthorisationPaymentMethods({
        adhocAuthorisationPaymentMethods: ['CASH' as any, 'CREDIT_CARD' as any, 'APP' as any],
        indent: 0,
      });
      expect(result).toEqual([
        '- **Adhoc authorisation payment methods**:',
        '\t- CASH',
        '\t- CREDIT_CARD',
        '\t- APP',
      ]);
    });

    it('should apply indentation based on indent parameter', () => {
      const result = MappingStationUtil.mapAdHocAuthorisationPaymentMethods({
        adhocAuthorisationPaymentMethods: ['CASH' as any, 'APP' as any],
        indent: 2,
      });
      expect(result).toEqual([
        '\t\t- **Adhoc authorisation payment methods**:',
        '\t\t\t- CASH',
        '\t\t\t- APP',
      ]);
    });

    it('should handle payment methods with falsy values', () => {
      const result = MappingStationUtil.mapAdHocAuthorisationPaymentMethods({
        adhocAuthorisationPaymentMethods: [null as any, undefined as any, 'APP' as any],
        indent: 1,
      });
      expect(result).toEqual([
        '\t- **Adhoc authorisation payment methods**:',
        '\t\t- null',
        '\t\t- undefined',
        '\t\t- APP',
      ]);
    });
  });

  describe('mapStationEvse', () => {
    let mockMapStatusSchedule: jest.SpyInstance;
    let mockMapCapabilities: jest.SpyInstance;
    let mockMapImages: jest.SpyInstance;
    let mockMapParkingRestrictions: jest.SpyInstance;
    let mockMapStationConnector: jest.SpyInstance;

    beforeEach(() => {
      mockMapStatusSchedule = jest
        .spyOn(MappingStationUtil, 'mapStatusSchedule')
        .mockReturnValue(['- StatusSchedule']);
      mockMapCapabilities = jest
        .spyOn(MappingStationUtil, 'mapCapabilities')
        .mockReturnValue(['- Capabilities']);
      mockMapImages = jest.spyOn(MappingUtil, 'mapImages').mockReturnValue(['- Images']);
      mockMapParkingRestrictions = jest
        .spyOn(MappingStationUtil, 'mapParkingRestrictions')
        .mockReturnValue(['- ParkingRestrictions']);
      mockMapStationConnector = jest
        .spyOn(MappingStationUtil, 'mapStationConnector')
        .mockReturnValue(['- Connector']);
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('should return an empty array if evse is undefined', () => {
      const result = MappingStationUtil.mapStationEvse({ evse: undefined, indent: 0 });
      expect(result).toEqual([]);
    });

    it('should return an empty array if evse is null', () => {
      const result = MappingStationUtil.mapStationEvse({ evse: null as any, indent: 0 });
      expect(result).toEqual([]);
    });

    it('should format all fields and call all mapping methods', () => {
      const evse = {
        uid: 'evse1',
        evse_id: 'EVSE123',
        status: 'AVAILABLE',
        status_schedule: [{}],
        capabilities: ['CHARGING_PROFILE_CAPABLE'],
        coordinates: { longitude: 4.9, latitude: 52.3 },
        floor_level: '1',
        last_updated: '2024-01-01',
        images: [],
        physical_reference: 'A1',
        parking_restrictions: ['EV_ONLY'],
        connectors: [{}, {}],
      } as any;

      const result = MappingStationUtil.mapStationEvse({ evse });

      expect(result).toEqual([
        '- **UID**: evse1',
        '\t- **EVSE ID**: EVSE123',
        '\t- **Status**: AVAILABLE',
        '- StatusSchedule',
        '- Capabilities',
        '\t- **Coordinates**: [4.9, 52.3]',
        '\t- **Floor level**: 1',
        '\t- **Last Updated**: 2024-01-01',
        '- Images',
        '\t- **Physical reference**: A1',
        '- ParkingRestrictions',
        '\t- **Connectors**:',
        '- Connector',
        '- Connector',
      ]);
      expect(mockMapStatusSchedule).toHaveBeenCalledWith({
        statusSchedule: evse.status_schedule,
        indent: 1,
      });
      expect(mockMapCapabilities).toHaveBeenCalledWith({
        capabilities: evse.capabilities,
        indent: 1,
      });
      expect(mockMapImages).toHaveBeenCalledWith({ images: evse.images, indent: 0 });
      expect(mockMapParkingRestrictions).toHaveBeenCalledWith({
        parkingRestrictions: evse.parking_restrictions,
        indent: 1,
      });
      expect(mockMapStationConnector).toHaveBeenCalledWith({
        connector: evse.connectors[0],
        indent: 2,
      });
      expect(mockMapStationConnector).toHaveBeenCalledWith({
        connector: evse.connectors[1],
        indent: 2,
      });
    });

    it('should handle missing optional fields gracefully', () => {
      mockMapStatusSchedule.mockReturnValue([]);
      mockMapCapabilities.mockReturnValue([]);
      mockMapImages.mockReturnValue([]);
      mockMapParkingRestrictions.mockReturnValue([]);
      mockMapStationConnector.mockReturnValue([]);

      const evse = {
        uid: 'evse2',
        connectors: [],
      } as any;

      const result = MappingStationUtil.mapStationEvse({ evse, indent: 0 });

      expect(result).toEqual([
        '- **UID**: evse2',
        '\t- **EVSE ID**: Not specified',
        '\t- **Status**: Not specified',
        '\t- **Connectors**:',
      ]);
    });

    it('should handle empty connectors array', () => {
      const evse = {
        uid: 'evse4',
        connectors: [],
      } as any;

      const result = MappingStationUtil.mapStationEvse({ evse, indent: 0 });

      expect(result).toEqual([
        '- **UID**: evse4',
        '\t- **EVSE ID**: Not specified',
        '\t- **Status**: Not specified',
        '- StatusSchedule',
        '- Capabilities',
        '- Images',
        '- ParkingRestrictions',
        '\t- **Connectors**:',
      ]);
    });

    it('should apply indentation based on indent parameter', () => {
      const evse = {
        uid: 'evse5',
        evse_id: 'EVSE5',
        status: 'BUSY',
        status_schedule: [{}],
        capabilities: ['REMOTE_START_STOP_CAPABLE'],
        coordinates: { longitude: 1.1, latitude: 2.2 },
        floor_level: 'B2',
        last_updated: '2024-02-02',
        images: [],
        physical_reference: 'B2',
        parking_restrictions: ['CUSTOMER_ONLY'],
        connectors: [{}],
      } as any;

      const result = MappingStationUtil.mapStationEvse({ evse, indent: 2 });

      expect(result).toEqual([
        '\t\t- **UID**: evse5',
        '\t\t\t- **EVSE ID**: EVSE5',
        '\t\t\t- **Status**: BUSY',
        '- StatusSchedule',
        '- Capabilities',
        '\t\t\t- **Coordinates**: [1.1, 2.2]',
        '\t\t\t- **Floor level**: B2',
        '\t\t\t- **Last Updated**: 2024-02-02',
        '- Images',
        '\t\t\t- **Physical reference**: B2',
        '- ParkingRestrictions',
        '\t\t\t- **Connectors**:',
        '- Connector',
      ]);
    });

    it('should not include optional fields if they are falsy', () => {
      const evse = {
        uid: 'evse6',
        evse_id: null,
        status: undefined,
        status_schedule: undefined,
        capabilities: undefined,
        coordinates: undefined,
        floor_level: undefined,
        last_updated: undefined,
        images: undefined,
        physical_reference: undefined,
        parking_restrictions: undefined,
        connectors: [],
      } as any;

      mockMapStatusSchedule.mockReturnValue([]);
      mockMapCapabilities.mockReturnValue([]);
      mockMapImages.mockReturnValue([]);
      mockMapParkingRestrictions.mockReturnValue([]);
      mockMapStationConnector.mockReturnValue([]);

      const result = MappingStationUtil.mapStationEvse({ evse, indent: 0 });

      expect(result).toEqual([
        '- **UID**: evse6',
        '\t- **EVSE ID**: Not specified',
        '\t- **Status**: Not specified',
        '\t- **Connectors**:',
      ]);
    });

    it('should handle connectors with falsy values', () => {
      mockMapStationConnector.mockImplementation(({ connector }) => [`- Connector ${connector}`]);
      const evse = {
        uid: 'evse7',
        connectors: [null, undefined, { id: 'c1' }],
      } as any;

      const result = MappingStationUtil.mapStationEvse({ evse, indent: 0 });

      expect(result).toEqual([
        '- **UID**: evse7',
        '\t- **EVSE ID**: Not specified',
        '\t- **Status**: Not specified',
        '- StatusSchedule',
        '- Capabilities',
        '- Images',
        '- ParkingRestrictions',
        '\t- **Connectors**:',
        '- Connector undefined',
        '- Connector undefined',
        '- Connector [object Object]',
      ]);
    });

    it('should handle coordinates with only longitude', () => {
      const evse = {
        uid: 'evse8',
        coordinates: { longitude: 4.9 },
        connectors: [],
      } as any;

      const result = MappingStationUtil.mapStationEvse({ evse, indent: 0 });

      expect(result).toEqual([
        '- **UID**: evse8',
        '\t- **EVSE ID**: Not specified',
        '\t- **Status**: Not specified',
        '- StatusSchedule',
        '- Capabilities',
        '- Images',
        '- ParkingRestrictions',
        '\t- **Connectors**:',
      ]);
    });

    it('should handle coordinates with only latitude', () => {
      const evse = {
        uid: 'evse9',
        coordinates: { latitude: 52.3 },
        connectors: [],
      } as any;

      const result = MappingStationUtil.mapStationEvse({ evse, indent: 0 });

      expect(result).toEqual([
        '- **UID**: evse9',
        '\t- **EVSE ID**: Not specified',
        '\t- **Status**: Not specified',
        '- StatusSchedule',
        '- Capabilities',
        '- Images',
        '- ParkingRestrictions',
        '\t- **Connectors**:',
      ]);
    });

    it('should handle coordinates with zero values', () => {
      const evse = {
        uid: 'evse10',
        coordinates: { longitude: 0, latitude: 0 },
        connectors: [],
      } as any;

      const result = MappingStationUtil.mapStationEvse({ evse, indent: 0 });

      expect(result).toEqual([
        '- **UID**: evse10',
        '\t- **EVSE ID**: Not specified',
        '\t- **Status**: Not specified',
        '- StatusSchedule',
        '- Capabilities',
        '- Images',
        '- ParkingRestrictions',
        '\t- **Connectors**:',
      ]);
    });

    it('should handle coordinates with negative values', () => {
      const evse = {
        uid: 'evse11',
        coordinates: { longitude: -74.0, latitude: -40.7 },
        connectors: [],
      } as any;

      const result = MappingStationUtil.mapStationEvse({ evse, indent: 0 });

      expect(result).toEqual([
        '- **UID**: evse11',
        '\t- **EVSE ID**: Not specified',
        '\t- **Status**: Not specified',
        '- StatusSchedule',
        '- Capabilities',
        '\t- **Coordinates**: [-74, -40.7]',
        '- Images',
        '- ParkingRestrictions',
        '\t- **Connectors**:',
      ]);
    });

    it('should handle empty coordinates object', () => {
      const evse = {
        uid: 'evse12',
        coordinates: {},
        connectors: [],
      } as any;

      const result = MappingStationUtil.mapStationEvse({ evse, indent: 0 });

      expect(result).toEqual([
        '- **UID**: evse12',
        '\t- **EVSE ID**: Not specified',
        '\t- **Status**: Not specified',
        '- StatusSchedule',
        '- Capabilities',
        '- Images',
        '- ParkingRestrictions',
        '\t- **Connectors**:',
      ]);
    });

    it('should handle floor_level with zero value', () => {
      const evse = {
        uid: 'evse13',
        floor_level: '0',
        connectors: [],
      } as any;

      const result = MappingStationUtil.mapStationEvse({ evse, indent: 0 });

      expect(result).toEqual([
        '- **UID**: evse13',
        '\t- **EVSE ID**: Not specified',
        '\t- **Status**: Not specified',
        '- StatusSchedule',
        '- Capabilities',
        '\t- **Floor level**: 0',
        '- Images',
        '- ParkingRestrictions',
        '\t- **Connectors**:',
      ]);
    });

    it('should handle floor_level with negative value', () => {
      const evse = {
        uid: 'evse14',
        floor_level: '-2',
        connectors: [],
      } as any;

      const result = MappingStationUtil.mapStationEvse({ evse, indent: 0 });

      expect(result).toEqual([
        '- **UID**: evse14',
        '\t- **EVSE ID**: Not specified',
        '\t- **Status**: Not specified',
        '- StatusSchedule',
        '- Capabilities',
        '\t- **Floor level**: -2',
        '- Images',
        '- ParkingRestrictions',
        '\t- **Connectors**:',
      ]);
    });

    it('should handle floor_level with empty string', () => {
      const evse = {
        uid: 'evse15',
        floor_level: '',
        connectors: [],
      } as any;

      const result = MappingStationUtil.mapStationEvse({ evse, indent: 0 });

      expect(result).toEqual([
        '- **UID**: evse15',
        '\t- **EVSE ID**: Not specified',
        '\t- **Status**: Not specified',
        '- StatusSchedule',
        '- Capabilities',
        '- Images',
        '- ParkingRestrictions',
        '\t- **Connectors**:',
      ]);
    });

    it('should handle last_updated with zero value', () => {
      const evse = {
        uid: 'evse16',
        last_updated: '0',
        connectors: [],
      } as any;

      const result = MappingStationUtil.mapStationEvse({ evse, indent: 0 });

      expect(result).toEqual([
        '- **UID**: evse16',
        '\t- **EVSE ID**: Not specified',
        '\t- **Status**: Not specified',
        '- StatusSchedule',
        '- Capabilities',
        '\t- **Last Updated**: 0',
        '- Images',
        '- ParkingRestrictions',
        '\t- **Connectors**:',
      ]);
    });

    it('should handle last_updated with empty string', () => {
      const evse = {
        uid: 'evse17',
        last_updated: '',
        connectors: [],
      } as any;

      const result = MappingStationUtil.mapStationEvse({ evse, indent: 0 });

      expect(result).toEqual([
        '- **UID**: evse17',
        '\t- **EVSE ID**: Not specified',
        '\t- **Status**: Not specified',
        '- StatusSchedule',
        '- Capabilities',
        '- Images',
        '- ParkingRestrictions',
        '\t- **Connectors**:',
      ]);
    });

    it('should handle physical_reference with zero value', () => {
      const evse = {
        uid: 'evse18',
        physical_reference: '0',
        connectors: [],
      } as any;

      const result = MappingStationUtil.mapStationEvse({ evse, indent: 0 });

      expect(result).toEqual([
        '- **UID**: evse18',
        '\t- **EVSE ID**: Not specified',
        '\t- **Status**: Not specified',
        '- StatusSchedule',
        '- Capabilities',
        '- Images',
        '\t- **Physical reference**: 0',
        '- ParkingRestrictions',
        '\t- **Connectors**:',
      ]);
    });

    it('should handle physical_reference with empty string', () => {
      const evse = {
        uid: 'evse19',
        physical_reference: '',
        connectors: [],
      } as any;

      const result = MappingStationUtil.mapStationEvse({ evse, indent: 0 });

      expect(result).toEqual([
        '- **UID**: evse19',
        '\t- **EVSE ID**: Not specified',
        '\t- **Status**: Not specified',
        '- StatusSchedule',
        '- Capabilities',
        '- Images',
        '- ParkingRestrictions',
        '\t- **Connectors**:',
      ]);
    });

    it('should handle evse_id with zero value', () => {
      const evse = {
        uid: 'evse20',
        evse_id: '0',
        connectors: [],
      } as any;

      const result = MappingStationUtil.mapStationEvse({ evse, indent: 0 });

      expect(result).toEqual([
        '- **UID**: evse20',
        '\t- **EVSE ID**: 0',
        '\t- **Status**: Not specified',
        '- StatusSchedule',
        '- Capabilities',
        '- Images',
        '- ParkingRestrictions',
        '\t- **Connectors**:',
      ]);
    });

    it('should handle evse_id with empty string', () => {
      const evse = {
        uid: 'evse21',
        evse_id: '',
        connectors: [],
      } as any;

      const result = MappingStationUtil.mapStationEvse({ evse, indent: 0 });

      expect(result).toEqual([
        '- **UID**: evse21',
        '\t- **EVSE ID**: ',
        '\t- **Status**: Not specified',
        '- StatusSchedule',
        '- Capabilities',
        '- Images',
        '- ParkingRestrictions',
        '\t- **Connectors**:',
      ]);
    });

    it('should handle status with zero value', () => {
      const evse = {
        uid: 'evse22',
        status: '0',
        connectors: [],
      } as any;

      const result = MappingStationUtil.mapStationEvse({ evse, indent: 0 });

      expect(result).toEqual([
        '- **UID**: evse22',
        '\t- **EVSE ID**: Not specified',
        '\t- **Status**: 0',
        '- StatusSchedule',
        '- Capabilities',
        '- Images',
        '- ParkingRestrictions',
        '\t- **Connectors**:',
      ]);
    });

    it('should handle status with empty string', () => {
      const evse = {
        uid: 'evse23',
        status: '',
        connectors: [],
      } as any;

      const result = MappingStationUtil.mapStationEvse({ evse, indent: 0 });

      expect(result).toEqual([
        '- **UID**: evse23',
        '\t- **EVSE ID**: Not specified',
        '\t- **Status**: ',
        '- StatusSchedule',
        '- Capabilities',
        '- Images',
        '- ParkingRestrictions',
        '\t- **Connectors**:',
      ]);
    });

    it('should handle uid with zero value', () => {
      const evse = {
        uid: '0',
        connectors: [],
      } as any;

      const result = MappingStationUtil.mapStationEvse({ evse, indent: 0 });

      expect(result).toEqual([
        '- **UID**: 0',
        '\t- **EVSE ID**: Not specified',
        '\t- **Status**: Not specified',
        '- StatusSchedule',
        '- Capabilities',
        '- Images',
        '- ParkingRestrictions',
        '\t- **Connectors**:',
      ]);
    });

    it('should handle uid with empty string', () => {
      const evse = {
        uid: '',
        connectors: [],
      } as any;

      const result = MappingStationUtil.mapStationEvse({ evse, indent: 0 });

      expect(result).toEqual([
        '- **UID**: ',
        '\t- **EVSE ID**: Not specified',
        '\t- **Status**: Not specified',
        '- StatusSchedule',
        '- Capabilities',
        '- Images',
        '- ParkingRestrictions',
        '\t- **Connectors**:',
      ]);
    });

    it('should handle connectors with undefined values', () => {
      const evse = {
        uid: 'evse24',
        connectors: undefined,
      } as any;

      const result = MappingStationUtil.mapStationEvse({ evse, indent: 0 });

      expect(result).toEqual([
        '- **UID**: evse24',
        '\t- **EVSE ID**: Not specified',
        '\t- **Status**: Not specified',
        '- StatusSchedule',
        '- Capabilities',
        '- Images',
        '- ParkingRestrictions',
        '\t- **Connectors**:',
      ]);
    });

    it('should handle large indent values correctly', () => {
      const evse = {
        uid: 'evse25',
        evse_id: 'EVSE25',
        status: 'AVAILABLE',
        connectors: [{}],
      } as any;

      const result = MappingStationUtil.mapStationEvse({ evse, indent: 5 });

      expect(result).toEqual([
        '\t\t\t\t\t- **UID**: evse25',
        '\t\t\t\t\t\t- **EVSE ID**: EVSE25',
        '\t\t\t\t\t\t- **Status**: AVAILABLE',
        '- StatusSchedule',
        '- Capabilities',
        '- Images',
        '- ParkingRestrictions',
        '\t\t\t\t\t\t- **Connectors**:',
        '- Connector',
      ]);
    });

    it('should verify all mapping methods are called with correct parameters for complex evse', () => {
      const evse = {
        uid: 'evse27',
        evse_id: 'EVSE27',
        status: 'BUSY',
        status_schedule: [{ period_begin: '08:00', period_end: '18:00', status: 'AVAILABLE' }],
        capabilities: ['CHARGING_PROFILE_CAPABLE', 'REMOTE_START_STOP_CAPABLE'],
        coordinates: { longitude: 4.9, latitude: 52.3 },
        floor_level: 'G',
        last_updated: '2024-01-01T10:00:00Z',
        images: [{ url: 'image.jpg' }],
        physical_reference: 'Spot A',
        parking_restrictions: ['EV_ONLY', 'CUSTOMER_ONLY'],
        connectors: [{ id: 'c1' }, { id: 'c2' }],
      } as any;

      MappingStationUtil.mapStationEvse({ evse, indent: 1 });

      expect(mockMapStatusSchedule).toHaveBeenCalledWith({
        statusSchedule: evse.status_schedule,
        indent: 2,
      });
      expect(mockMapCapabilities).toHaveBeenCalledWith({
        capabilities: evse.capabilities,
        indent: 2,
      });
      expect(mockMapImages).toHaveBeenCalledWith({
        images: evse.images,
        indent: 1,
      });
      expect(mockMapParkingRestrictions).toHaveBeenCalledWith({
        parkingRestrictions: evse.parking_restrictions,
        indent: 2,
      });
      expect(mockMapStationConnector).toHaveBeenCalledTimes(2);
      expect(mockMapStationConnector).toHaveBeenNthCalledWith(1, {
        connector: { id: 'c1' },
        indent: 3,
      });
      expect(mockMapStationConnector).toHaveBeenNthCalledWith(2, {
        connector: { id: 'c2' },
        indent: 3,
      });
    });
  });

  describe('mapStatusSchedule', () => {
    it('should return an empty array if statusSchedule is undefined', () => {
      const result = MappingStationUtil.mapStatusSchedule({ statusSchedule: undefined });
      expect(result).toEqual([]);
    });

    it('should return an empty array if statusSchedule is null', () => {
      const result = MappingStationUtil.mapStatusSchedule({ statusSchedule: null as any });
      expect(result).toEqual([]);
    });

    it('should return an empty array if statusSchedule is an empty array', () => {
      const result = MappingStationUtil.mapStatusSchedule({ statusSchedule: [] });
      expect(result).toEqual([]);
    });

    it('should return formatted string for a single status schedule entry', () => {
      const statusSchedule: Maybe<Array<Maybe<OCPIStatusSchedule>>> = [
        {
          period_begin: '2024-01-01T08:00:00Z',
          period_end: '2024-01-01T18:00:00Z',
          status: OCPIStatus.AVAILABLE,
        },
      ];
      const result = MappingStationUtil.mapStatusSchedule({ statusSchedule, indent: 0 });
      expect(result).toEqual([
        '- **Status Schedule**:',
        '\t- Between 2024-01-01T08:00:00Z and 2024-01-01T18:00:00Z the status will be AVAILABLE',
      ]);
    });

    it('should handle missing period_begin and period_end', () => {
      const statusSchedule: Maybe<Array<Maybe<OCPIStatusSchedule>>> = [
        {
          status: OCPIStatus.CHARGING,
        },
      ];
      const result = MappingStationUtil.mapStatusSchedule({ statusSchedule, indent: 0 });
      expect(result).toEqual([
        '- **Status Schedule**:',
        '\t- Between undefined and undefined the status will be CHARGING',
      ]);
    });

    it('should handle missing status', () => {
      const statusSchedule: Maybe<Array<Maybe<OCPIStatusSchedule>>> = [
        {
          period_begin: '2024-01-01T08:00:00Z',
          period_end: '2024-01-01T18:00:00Z',
        },
      ];
      const result = MappingStationUtil.mapStatusSchedule({ statusSchedule, indent: 0 });
      expect(result).toEqual([
        '- **Status Schedule**:',
        '\t- Between 2024-01-01T08:00:00Z and 2024-01-01T18:00:00Z the status will be undefined',
      ]);
    });

    it('should handle multiple status schedule entries', () => {
      const statusSchedule: Maybe<Array<Maybe<OCPIStatusSchedule>>> = [
        {
          period_begin: '2024-01-01T08:00:00Z',
          period_end: '2024-01-01T12:00:00Z',
          status: OCPIStatus.AVAILABLE,
        },
        {
          period_begin: '2024-01-01T12:00:00Z',
          period_end: '2024-01-01T18:00:00Z',
          status: OCPIStatus.CHARGING,
        },
      ];
      const result = MappingStationUtil.mapStatusSchedule({ statusSchedule, indent: 1 });
      expect(result).toEqual([
        '\t- **Status Schedule**:',
        '\t\t- Between 2024-01-01T08:00:00Z and 2024-01-01T12:00:00Z the status will be AVAILABLE',
        '\t\t- Between 2024-01-01T12:00:00Z and 2024-01-01T18:00:00Z the status will be CHARGING',
      ]);
    });

    it('should apply indentation based on indent parameter', () => {
      const statusSchedule: Maybe<Array<Maybe<OCPIStatusSchedule>>> = [
        {
          period_begin: '2024-01-01T08:00:00Z',
          period_end: '2024-01-01T18:00:00Z',
          status: OCPIStatus.AVAILABLE,
        },
      ];
      const result = MappingStationUtil.mapStatusSchedule({ statusSchedule, indent: 2 });
      expect(result).toEqual([
        '\t\t- **Status Schedule**:',
        '\t\t\t- Between 2024-01-01T08:00:00Z and 2024-01-01T18:00:00Z the status will be AVAILABLE',
      ]);
    });

    it('should handle statusSchedule entries with falsy values', () => {
      const statusSchedule: Maybe<Array<Maybe<OCPIStatusSchedule>>> = [
        null,
        undefined,
        {
          period_begin: null,
          period_end: undefined,
          status: 0 as any,
        },
      ] as any;
      const result = MappingStationUtil.mapStatusSchedule({ statusSchedule, indent: 0 });
      expect(result).toEqual([
        '- **Status Schedule**:',
        '\t- Between null and undefined the status will be 0',
      ]);
    });
  });

  describe('mapCapabilities', () => {
    it('should return an empty array if capabilities is undefined', () => {
      const result = MappingStationUtil.mapCapabilities({ capabilities: undefined });
      expect(result).toEqual([]);
    });

    it('should return an empty array if capabilities is null', () => {
      const result = MappingStationUtil.mapCapabilities({ capabilities: null as any });
      expect(result).toEqual([]);
    });

    it('should return an empty array if capabilities is an empty array', () => {
      const result = MappingStationUtil.mapCapabilities({ capabilities: [] });
      expect(result).toEqual([]);
    });

    it('should return formatted string for a single capability', () => {
      const result = MappingStationUtil.mapCapabilities({
        capabilities: ['CHARGING_PROFILE_CAPABLE' as any],
        indent: 0,
      });
      expect(result).toEqual(['- **Capabilities**:', '\t- CHARGING_PROFILE_CAPABLE']);
    });

    it('should return formatted strings for multiple capabilities', () => {
      const result = MappingStationUtil.mapCapabilities({
        capabilities: [
          'CHARGING_PROFILE_CAPABLE' as any,
          'REMOTE_START_STOP_CAPABLE' as any,
          'RESERVABLE' as any,
        ],
        indent: 0,
      });
      expect(result).toEqual([
        '- **Capabilities**:',
        '\t- CHARGING_PROFILE_CAPABLE',
        '\t- REMOTE_START_STOP_CAPABLE',
        '\t- RESERVABLE',
      ]);
    });

    it('should apply indentation based on indent parameter', () => {
      const result = MappingStationUtil.mapCapabilities({
        capabilities: ['CHARGING_PROFILE_CAPABLE' as any, 'REMOTE_START_STOP_CAPABLE' as any],
        indent: 2,
      });
      expect(result).toEqual([
        '\t\t- **Capabilities**:',
        '\t\t\t- CHARGING_PROFILE_CAPABLE',
        '\t\t\t- REMOTE_START_STOP_CAPABLE',
      ]);
    });

    it('should handle capabilities with falsy values', () => {
      const result = MappingStationUtil.mapCapabilities({
        capabilities: [null as any, undefined as any, 'REMOTE_START_STOP_CAPABLE' as any],
        indent: 1,
      });
      expect(result).toEqual(['\t- **Capabilities**:', '\t\t- REMOTE_START_STOP_CAPABLE']);
    });

    it('should handle capabilities with all falsy values', () => {
      const result = MappingStationUtil.mapCapabilities({
        capabilities: [null as any, undefined as any, false as any, 0 as any, '' as any],
        indent: 0,
      });
      // Only 0 and false are truthy enough to be included as string, but '' is falsy and filtered out
      expect(result).toEqual([]);
    });

    it('should handle capabilities with a mix of valid and falsy values', () => {
      const result = MappingStationUtil.mapCapabilities({
        capabilities: [
          null as any,
          'REMOTE_START_STOP_CAPABLE' as any,
          undefined as any,
          'RESERVABLE' as any,
          '' as any,
        ],
        indent: 1,
      });
      expect(result).toEqual([
        '\t- **Capabilities**:',
        '\t\t- REMOTE_START_STOP_CAPABLE',
        '\t\t- RESERVABLE',
      ]);
    });

    it('should handle capabilities with numeric values', () => {
      const result = MappingStationUtil.mapCapabilities({
        capabilities: [1 as any, 2 as any],
        indent: 0,
      });
      expect(result).toEqual(['- **Capabilities**:', '\t- 1', '\t- 2']);
    });

    it('should handle capabilities with boolean true', () => {
      const result = MappingStationUtil.mapCapabilities({
        capabilities: [true as any, 'REMOTE_START_STOP_CAPABLE' as any],
        indent: 0,
      });
      expect(result).toEqual(['- **Capabilities**:', '\t- true', '\t- REMOTE_START_STOP_CAPABLE']);
    });

    it('should handle capabilities with objects', () => {
      const obj = { type: 'CUSTOM' };
      const result = MappingStationUtil.mapCapabilities({
        capabilities: [obj as any],
        indent: 0,
      });
      expect(result).toEqual(['- **Capabilities**:', '\t- [object Object]']);
    });

    it('should handle indent as undefined', () => {
      const result = MappingStationUtil.mapCapabilities({
        capabilities: ['REMOTE_START_STOP_CAPABLE' as any],
        indent: undefined,
      });
      expect(result).toEqual(['- **Capabilities**:', '\t- REMOTE_START_STOP_CAPABLE']);
    });

    it('should handle indent as 0', () => {
      const result = MappingStationUtil.mapCapabilities({
        capabilities: ['REMOTE_START_STOP_CAPABLE' as any],
        indent: 0,
      });
      expect(result).toEqual(['- **Capabilities**:', '\t- REMOTE_START_STOP_CAPABLE']);
    });

    it('should handle indent as a large number', () => {
      const result = MappingStationUtil.mapCapabilities({
        capabilities: ['REMOTE_START_STOP_CAPABLE' as any],
        indent: 5,
      });
      expect(result).toEqual([
        '\t\t\t\t\t- **Capabilities**:',
        '\t\t\t\t\t\t- REMOTE_START_STOP_CAPABLE',
      ]);
    });
  });

  describe('mapParkingRestrictions', () => {
    it('should return an empty array if parkingRestrictions is undefined', () => {
      const result = MappingStationUtil.mapParkingRestrictions({ parkingRestrictions: undefined });
      expect(result).toEqual([]);
    });

    it('should return an empty array if parkingRestrictions is null', () => {
      const result = MappingStationUtil.mapParkingRestrictions({
        parkingRestrictions: null as any,
      });
      expect(result).toEqual([]);
    });

    it('should return an empty array if parkingRestrictions is an empty array', () => {
      const result = MappingStationUtil.mapParkingRestrictions({ parkingRestrictions: [] });
      expect(result).toEqual([]);
    });

    it('should return formatted string for a single parking restriction', () => {
      const result = MappingStationUtil.mapParkingRestrictions({
        parkingRestrictions: ['EV_ONLY' as any],
        indent: 0,
      });
      expect(result).toEqual(['- **Parking Restrictions**:', '\t- EV_ONLY']);
    });

    it('should return formatted strings for multiple parking restrictions', () => {
      const result = MappingStationUtil.mapParkingRestrictions({
        parkingRestrictions: ['EV_ONLY' as any, 'CUSTOMER_ONLY' as any, 'DISABLED' as any],
        indent: 0,
      });
      expect(result).toEqual([
        '- **Parking Restrictions**:',
        '\t- EV_ONLY',
        '\t- CUSTOMER_ONLY',
        '\t- DISABLED',
      ]);
    });

    it('should apply indentation based on indent parameter', () => {
      const result = MappingStationUtil.mapParkingRestrictions({
        parkingRestrictions: ['EV_ONLY' as any, 'CUSTOMER_ONLY' as any],
        indent: 2,
      });
      expect(result).toEqual([
        '\t\t- **Parking Restrictions**:',
        '\t\t\t- EV_ONLY',
        '\t\t\t- CUSTOMER_ONLY',
      ]);
    });

    it('should handle parkingRestrictions with falsy values', () => {
      const result = MappingStationUtil.mapParkingRestrictions({
        parkingRestrictions: [null as any, undefined as any, 'EV_ONLY' as any],
        indent: 1,
      });
      expect(result).toEqual(['\t- **Parking Restrictions**:', '\t\t- EV_ONLY']);
    });

    it('should handle parkingRestrictions with all falsy values', () => {
      const result = MappingStationUtil.mapParkingRestrictions({
        parkingRestrictions: [null as any, undefined as any, false as any, 0 as any, '' as any],
        indent: 0,
      });
      expect(result).toEqual([]);
    });

    it('should handle parkingRestrictions with a mix of valid and falsy values', () => {
      const result = MappingStationUtil.mapParkingRestrictions({
        parkingRestrictions: [
          null as any,
          'EV_ONLY' as any,
          undefined as any,
          'CUSTOMER_ONLY' as any,
          '' as any,
        ],
        indent: 1,
      });
      expect(result).toEqual([
        '\t- **Parking Restrictions**:',
        '\t\t- EV_ONLY',
        '\t\t- CUSTOMER_ONLY',
      ]);
    });

    it('should handle parkingRestrictions with numeric values', () => {
      const result = MappingStationUtil.mapParkingRestrictions({
        parkingRestrictions: [1 as any, 2 as any],
        indent: 0,
      });
      expect(result).toEqual(['- **Parking Restrictions**:', '\t- 1', '\t- 2']);
    });

    it('should handle parkingRestrictions with boolean true', () => {
      const result = MappingStationUtil.mapParkingRestrictions({
        parkingRestrictions: [true as any, 'EV_ONLY' as any],
        indent: 0,
      });
      expect(result).toEqual(['- **Parking Restrictions**:', '\t- true', '\t- EV_ONLY']);
    });

    it('should handle parkingRestrictions with objects', () => {
      const obj = { type: 'CUSTOM' };
      const result = MappingStationUtil.mapParkingRestrictions({
        parkingRestrictions: [obj as any],
        indent: 0,
      });
      expect(result).toEqual(['- **Parking Restrictions**:', '\t- [object Object]']);
    });

    it('should handle indent as undefined', () => {
      const result = MappingStationUtil.mapParkingRestrictions({
        parkingRestrictions: ['EV_ONLY' as any],
        indent: undefined,
      });
      expect(result).toEqual(['- **Parking Restrictions**:', '\t- EV_ONLY']);
    });

    it('should handle indent as 0', () => {
      const result = MappingStationUtil.mapParkingRestrictions({
        parkingRestrictions: ['EV_ONLY' as any],
        indent: 0,
      });
      expect(result).toEqual(['- **Parking Restrictions**:', '\t- EV_ONLY']);
    });

    it('should handle indent as a large number', () => {
      const result = MappingStationUtil.mapParkingRestrictions({
        parkingRestrictions: ['EV_ONLY' as any],
        indent: 5,
      });
      expect(result).toEqual(['\t\t\t\t\t- **Parking Restrictions**:', '\t\t\t\t\t\t- EV_ONLY']);
    });
  });

  describe('mapStationConnector', () => {
    let mockMapStationPrices: jest.SpyInstance;
    let mockMapTariffs: jest.SpyInstance;
    let mockMapConnectorType: jest.SpyInstance;

    beforeEach(() => {
      mockMapStationPrices = jest
        .spyOn(MappingPricesUtil, 'mapStationPrices')
        .mockReturnValue(['- Prices']);
      mockMapTariffs = jest.spyOn(MappingTariffUtil, 'mapTariffs').mockReturnValue(['- Tariffs']);
      mockMapConnectorType = jest
        .spyOn(MappingUtil, 'mapConnectorType')
        .mockImplementation(type => `Type:${type}`);
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('should return an empty array if connector is undefined', () => {
      const result = MappingStationUtil.mapStationConnector({ connector: undefined, indent: 0 });
      expect(result).toEqual([]);
    });

    it('should return an empty array if connector is null', () => {
      const result = MappingStationUtil.mapStationConnector({ connector: null as any, indent: 0 });
      expect(result).toEqual([]);
    });

    it('should format all fields and call all mapping methods', () => {
      const connector = {
        id: 'c1',
        standard: 'IEC_62196_T2',
        power: 22,
        max_amperage: 32,
        max_electric_power: 22000,
        max_voltage: 400,
        power_type: 'AC_3_PHASE',
        format: 'SOCKET',
        last_updated: '2024-01-01',
        terms_and_conditions: 'https://terms',
        prices: [{ price: 1 }],
        tariff: [{ id: 't1' }],
      } as any;

      const result = MappingStationUtil.mapStationConnector({ connector, indent: 1 });

      expect(result).toEqual([
        '\t- **ID**: c1',
        '\t\t- **Standard**: Type:IEC_62196_T2',
        '\t\t- **Power**: 22 kWh',
        '\t\t- **Max amperage**: 32 A',
        '\t\t- **Max electric power**: 22000 Wh',
        '\t\t- **Max voltage**: 400 V',
        '\t\t- **Power type**: AC_3_PHASE',
        '\t\t- **Format**: SOCKET',
        '\t\t- **Last Updated**: 2024-01-01',
        '\t\t- **Terms and conditions**: https://terms',
        '- Prices',
        '- Tariffs',
      ]);
      expect(mockMapConnectorType).toHaveBeenCalledWith('IEC_62196_T2');
      expect(mockMapStationPrices).toHaveBeenCalledWith({ prices: connector.prices, indent: 2 });
      expect(mockMapTariffs).toHaveBeenCalledWith({ tariffs: connector['tariff'], indent: 2 });
    });

    it('should handle missing optional fields gracefully', () => {
      mockMapStationPrices.mockReturnValue([]);
      mockMapTariffs.mockReturnValue([]);
      const connector = {
        id: 'c2',
        standard: undefined,
        power: undefined,
        max_amperage: undefined,
        max_electric_power: undefined,
        max_voltage: undefined,
        power_type: undefined,
        format: undefined,
        last_updated: undefined,
        terms_and_conditions: undefined,
        prices: undefined,
        tariff: undefined,
      } as any;

      const result = MappingStationUtil.mapStationConnector({ connector, indent: 0 });

      expect(result).toEqual([
        '- **ID**: c2',
        '\t- **Standard**: Type:undefined',
        '\t- **Power**: NaN kWh',
      ]);
    });

    it('should handle falsy values for all fields', () => {
      mockMapStationPrices.mockReturnValue([]);
      mockMapTariffs.mockReturnValue([]);
      const connector = {
        id: 0,
        standard: 0,
        power: 0,
        max_amperage: 0,
        max_electric_power: 0,
        max_voltage: 0,
        power_type: 0,
        format: 0,
        last_updated: 0,
        terms_and_conditions: 0,
        prices: [],
        tariff: [],
      } as any;

      const result = MappingStationUtil.mapStationConnector({ connector, indent: 0 });

      expect(result).toEqual([
        '- **ID**: 0',
        '\t- **Standard**: Type:0',
        '\t- **Power**: 0 kWh',
        '\t- **Max amperage**: 0 A',
        '\t- **Max electric power**: 0 Wh',
        '\t- **Max voltage**: 0 V',
        '\t- **Power type**: 0',
        '\t- **Format**: 0',
        '\t- **Last Updated**: 0',
        '\t- **Terms and conditions**: 0',
      ]);
    });

    it('should apply indentation based on indent parameter', () => {
      const connector = {
        id: 'c3',
        standard: 'IEC_62196_T2',
        power: 11,
        prices: [],
        tariff: [],
      } as any;

      const result = MappingStationUtil.mapStationConnector({ connector, indent: 2 });

      expect(result).toEqual([
        '\t\t- **ID**: c3',
        '\t\t\t- **Standard**: Type:IEC_62196_T2',
        '\t\t\t- **Power**: 11 kWh',
        '- Prices',
        '- Tariffs',
      ]);
    });

    it('should handle connector with falsy prices and tariffs', () => {
      mockMapStationPrices.mockReturnValue([]);
      mockMapTariffs.mockReturnValue([]);
      const connector = {
        id: 'c4',
        standard: 'IEC_62196_T2',
        power: 22,
        prices: null,
        tariff: null,
      } as any;

      const result = MappingStationUtil.mapStationConnector({ connector, indent: 0 });

      expect(result).toEqual([
        '- **ID**: c4',
        '\t- **Standard**: Type:IEC_62196_T2',
        '\t- **Power**: 22 kWh',
      ]);
    });

    it('should handle connector with falsy standard', () => {
      const connector = {
        id: 'c5',
        standard: null,
        power: 22,
        prices: [],
        tariff: [],
      } as any;

      const result = MappingStationUtil.mapStationConnector({ connector, indent: 0 });

      expect(result).toEqual([
        '- **ID**: c5',
        '\t- **Standard**: Type:null',
        '\t- **Power**: 22 kWh',
        '- Prices',
        '- Tariffs',
      ]);
    });

    it('should handle connector with falsy id', () => {
      const connector = {
        id: null,
        standard: 'IEC_62196_T2',
        power: 22,
        prices: [],
        tariff: [],
      } as any;

      const result = MappingStationUtil.mapStationConnector({ connector, indent: 0 });

      expect(result).toEqual([
        '- **ID**: null',
        '\t- **Standard**: Type:IEC_62196_T2',
        '\t- **Power**: 22 kWh',
        '- Prices',
        '- Tariffs',
      ]);
    });

    it('should handle connector with only required fields', () => {
      mockMapStationPrices.mockReturnValue([]);
      mockMapTariffs.mockReturnValue([]);
      const connector = {
        id: 'c6',
        standard: 'IEC_62196_T2',
        power: 22,
      } as any;

      const result = MappingStationUtil.mapStationConnector({ connector, indent: 0 });

      expect(result).toEqual([
        '- **ID**: c6',
        '\t- **Standard**: Type:IEC_62196_T2',
        '\t- **Power**: 22 kWh',
      ]);
    });

    it('should handle connector with falsy values for all optional fields', () => {
      mockMapStationPrices.mockReturnValue([]);
      mockMapTariffs.mockReturnValue([]);
      const connector = {
        id: 'c7',
        standard: 'IEC_62196_T2',
        power: 22,
        max_amperage: null,
        max_electric_power: undefined,
        max_voltage: null,
        power_type: undefined,
        format: null,
        last_updated: undefined,
        terms_and_conditions: null,
        prices: undefined,
        tariff: undefined,
      } as any;

      const result = MappingStationUtil.mapStationConnector({ connector, indent: 0 });

      expect(result).toEqual([
        '- **ID**: c7',
        '\t- **Standard**: Type:IEC_62196_T2',
        '\t- **Power**: 22 kWh',
      ]);
    });
  });
});
