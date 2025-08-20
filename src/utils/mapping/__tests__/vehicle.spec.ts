import {
  AccelerationUnit,
  DistanceUnit,
  MeasurementUnit,
  SpeedUnit,
  VehicleDrivetrainType,
  WeightUnit,
} from '@chargetrip/types';
import { MappingVehicleUtil } from '../vehicle';

describe('MappingVehicleUtil', () => {
  describe('mapDrainType', () => {
    it('should map BEV to "Battery Electric Vehicle (BEV)"', () => {
      expect(MappingVehicleUtil.mapDrainType(VehicleDrivetrainType.BEV)).toBe(
        'Battery Electric Vehicle (BEV)',
      );
    });

    it('should map PHEV to "Plug-in Hybrid Electric Vehicle (PHEV)"', () => {
      expect(MappingVehicleUtil.mapDrainType(VehicleDrivetrainType.PHEV)).toBe(
        'Plug-in Hybrid Electric Vehicle (PHEV)',
      );
    });

    it('should map HEV to "Hybrid Electric Vehicle (HEV)"', () => {
      expect(MappingVehicleUtil.mapDrainType(VehicleDrivetrainType.HEV)).toBe(
        'Hybrid Electric Vehicle (HEV)',
      );
    });

    it('should map EREV to "Extended Range Electric Vehicle (EREV)"', () => {
      expect(MappingVehicleUtil.mapDrainType(VehicleDrivetrainType.EREV)).toBe(
        'Extended Range Electric Vehicle (EREV)',
      );
    });

    it('should return "Unknown Drivetrain Type" for unknown value', () => {
      // @ts-expect-error purposely passing invalid value
      expect(MappingVehicleUtil.mapDrainType('UNKNOWN')).toBe('Unknown Drivetrain Type');
    });
  });

  describe('mapVehicleRegion', () => {
    it('should map AF to "Africa"', () => {
      // @ts-expect-error purposely passing string value for test
      expect(MappingVehicleUtil.mapVehicleRegion('AF')).toBe('Africa');
    });

    it('should map AS to "Asia"', () => {
      // @ts-expect-error purposely passing string value for test
      expect(MappingVehicleUtil.mapVehicleRegion('AS')).toBe('Asia');
    });

    it('should map EU to "Europe"', () => {
      // @ts-expect-error purposely passing string value for test
      expect(MappingVehicleUtil.mapVehicleRegion('EU')).toBe('Europe');
    });

    it('should map NA to "North America"', () => {
      // @ts-expect-error purposely passing string value for test
      expect(MappingVehicleUtil.mapVehicleRegion('NA')).toBe('North America');
    });

    it('should map SA to "South America"', () => {
      // @ts-expect-error purposely passing string value for test
      expect(MappingVehicleUtil.mapVehicleRegion('SA')).toBe('South America');
    });

    it('should map OC to "Oceania"', () => {
      // @ts-expect-error purposely passing string value for test
      expect(MappingVehicleUtil.mapVehicleRegion('OC')).toBe('Oceania');
    });

    it('should return "Unknown" for undefined', () => {
      expect(MappingVehicleUtil.mapVehicleRegion(undefined)).toBe('Unknown');
    });

    it('should return "Unknown" for unknown value', () => {
      // @ts-expect-error purposely passing invalid value
      expect(MappingVehicleUtil.mapVehicleRegion('XX')).toBe('Unknown');
    });
  });

  describe('mapVehicleList', () => {
    const mockVehicle = {
      id: 'vehicle123',
      naming: {
        make: 'Tesla',
        model: 'Model S',
        chargetrip_version: '2022',
      },
      drivetrain: {
        type: VehicleDrivetrainType.BEV,
      },
      connectors: [
        { standard: 'TYPE2', power: 22 },
        { standard: 'CHADEMO', power: 50 },
      ],
      adapters: [{ standard: 'TESLA', power: 120 }],
      battery: {
        full_kwh: 100,
        usable_kwh: 95,
        type: 'LITHIUM_ION',
      },
      body: {
        seats: 5,
      },
      availability: { status: 'AVAILABLE' },
      range: {
        chargetrip_range: {
          worst: 350,
          best: 500,
        },
      },
      region: ['EU', 'NA'],
      purpose: 'Personal',
      type: 'Sedan',
      media: {
        image: {
          url: 'https://tesla.com/model-s.jpg',
          thumbnail_url: 'https://tesla.com/model-s-thumb.jpg',
        },
      },
    };

    const mockDistanceUnit = 'km';

    it('should return a formatted array of vehicle details', () => {
      const result = MappingVehicleUtil.mapVehicleList({
        vehicle: mockVehicle as any,
        distanceUnit: mockDistanceUnit as any,
      });

      expect(result).toEqual([
        '- **Tesla Model S 2022** (with vehicle ID: vehicle123) has the following details:',
        '\t- **Make**: Tesla',
        '\t- **Model**: Model S',
        '\t- **Version**: 2022',
        '\t- **Drivetrain Type**: Battery Electric Vehicle (BEV)',
        '\t- **Connectors**:',
        '\t\t- Unknown of 22 kWh',
        '\t\t- CHAdeMO of 50 kWh',
        '\t- **Adapters**:',
        '\t\t- Unknown of 120 kWh',
        '\t- **Battery**:',
        '\t\t- **Full Capacity**: 100 kWh',
        '\t\t- **Usable Capacity**: 95 kWh',
        '\t\t- **Type**: LITHIUM ION',
        '\t- **Body**:',
        '\t\t- **Seats**: 5',
        '\t- **Availability Status**: AVAILABLE',
        '\t- **Range**:',
        '\t\t- **Chargetrip Range**:',
        '\t\t\t- **Worst**: 350 km',
        '\t\t\t- **Best**: 500 km',
        '\t- **Region**: Europe, North America',
        '\t- **Purpose**: Personal',
        '\t- **Type**: Sedan',
        '\t- **Media**:',
        '\t\t- **Image URL**: https://tesla.com/model-s.jpg',
        '\t\t- **Thumbnail URL**: https://tesla.com/model-s-thumb.jpg',
      ]);
    });

    it('should handle missing adapters gracefully', () => {
      const vehicleNoAdapters = { ...mockVehicle, adapters: [] };
      const result = MappingVehicleUtil.mapVehicleList({
        vehicle: vehicleNoAdapters as any,
        distanceUnit: mockDistanceUnit as any,
      });

      expect(result).toEqual([
        '- **Tesla Model S 2022** (with vehicle ID: vehicle123) has the following details:',
        '\t- **Make**: Tesla',
        '\t- **Model**: Model S',
        '\t- **Version**: 2022',
        '\t- **Drivetrain Type**: Battery Electric Vehicle (BEV)',
        '\t- **Connectors**:',
        '\t\t- Unknown of 22 kWh',
        '\t\t- CHAdeMO of 50 kWh',
        '\t- **Battery**:',
        '\t\t- **Full Capacity**: 100 kWh',
        '\t\t- **Usable Capacity**: 95 kWh',
        '\t\t- **Type**: LITHIUM ION',
        '\t- **Body**:',
        '\t\t- **Seats**: 5',
        '\t- **Availability Status**: AVAILABLE',
        '\t- **Range**:',
        '\t\t- **Chargetrip Range**:',
        '\t\t\t- **Worst**: 350 km',
        '\t\t\t- **Best**: 500 km',
        '\t- **Region**: Europe, North America',
        '\t- **Purpose**: Personal',
        '\t- **Type**: Sedan',
        '\t- **Media**:',
        '\t\t- **Image URL**: https://tesla.com/model-s.jpg',
        '\t\t- **Thumbnail URL**: https://tesla.com/model-s-thumb.jpg',
      ]);
    });

    it('should handle missing image and thumbnail URLs', () => {
      const vehicleNoMedia = {
        ...mockVehicle,
        media: { image: {} },
      };
      const result = MappingVehicleUtil.mapVehicleList({
        vehicle: vehicleNoMedia as any,
        distanceUnit: mockDistanceUnit as any,
      });

      expect(result).toEqual([
        '- **Tesla Model S 2022** (with vehicle ID: vehicle123) has the following details:',
        '\t- **Make**: Tesla',
        '\t- **Model**: Model S',
        '\t- **Version**: 2022',
        '\t- **Drivetrain Type**: Battery Electric Vehicle (BEV)',
        '\t- **Connectors**:',
        '\t\t- Unknown of 22 kWh',
        '\t\t- CHAdeMO of 50 kWh',
        '\t- **Adapters**:',
        '\t\t- Unknown of 120 kWh',
        '\t- **Battery**:',
        '\t\t- **Full Capacity**: 100 kWh',
        '\t\t- **Usable Capacity**: 95 kWh',
        '\t\t- **Type**: LITHIUM ION',
        '\t- **Body**:',
        '\t\t- **Seats**: 5',
        '\t- **Availability Status**: AVAILABLE',
        '\t- **Range**:',
        '\t\t- **Chargetrip Range**:',
        '\t\t\t- **Worst**: 350 km',
        '\t\t\t- **Best**: 500 km',
        '\t- **Region**: Europe, North America',
        '\t- **Purpose**: Personal',
        '\t- **Type**: Sedan',
        '\t- **Media**:',
        '\t\t- **Image URL**: No image available',
        '\t\t- **Thumbnail URL**: No thumbnail available',
      ]);
    });

    it('should indent output when indent is provided', () => {
      const result = MappingVehicleUtil.mapVehicleList({
        vehicle: mockVehicle as any,
        distanceUnit: mockDistanceUnit as any,
        indent: 2,
      });

      expect(result).toEqual([
        '\t\t- **Tesla Model S 2022** (with vehicle ID: vehicle123) has the following details:',
        '\t\t\t- **Make**: Tesla',
        '\t\t\t- **Model**: Model S',
        '\t\t\t- **Version**: 2022',
        '\t\t\t- **Drivetrain Type**: Battery Electric Vehicle (BEV)',
        '\t\t\t- **Connectors**:',
        '\t\t\t\t- Unknown of 22 kWh',
        '\t\t\t\t- CHAdeMO of 50 kWh',
        '\t\t\t- **Adapters**:',
        '\t\t\t\t- Unknown of 120 kWh',
        '\t\t\t- **Battery**:',
        '\t\t\t\t- **Full Capacity**: 100 kWh',
        '\t\t\t\t- **Usable Capacity**: 95 kWh',
        '\t\t\t\t- **Type**: LITHIUM ION',
        '\t\t\t- **Body**:',
        '\t\t\t\t- **Seats**: 5',
        '\t\t\t- **Availability Status**: AVAILABLE',
        '\t\t\t- **Range**:',
        '\t\t\t\t- **Chargetrip Range**:',
        '\t\t\t\t\t- **Worst**: 350 km',
        '\t\t\t\t\t- **Best**: 500 km',
        '\t\t\t- **Region**: Europe, North America',
        '\t\t\t- **Purpose**: Personal',
        '\t\t\t- **Type**: Sedan',
        '\t\t\t- **Media**:',
        '\t\t\t\t- **Image URL**: https://tesla.com/model-s.jpg',
        '\t\t\t\t- **Thumbnail URL**: https://tesla.com/model-s-thumb.jpg',
      ]);
    });

    it('should handle missing connectors gracefully', () => {
      const vehicleNoConnectors = { ...mockVehicle, connectors: [] };
      const result = MappingVehicleUtil.mapVehicleList({
        vehicle: vehicleNoConnectors as any,
        distanceUnit: mockDistanceUnit as any,
      });

      expect(result).toEqual([
        '- **Tesla Model S 2022** (with vehicle ID: vehicle123) has the following details:',
        '\t- **Make**: Tesla',
        '\t- **Model**: Model S',
        '\t- **Version**: 2022',
        '\t- **Drivetrain Type**: Battery Electric Vehicle (BEV)',
        '\t- **Connectors**:',
        '\t- **Adapters**:',
        '\t\t- Unknown of 120 kWh',
        '\t- **Battery**:',
        '\t\t- **Full Capacity**: 100 kWh',
        '\t\t- **Usable Capacity**: 95 kWh',
        '\t\t- **Type**: LITHIUM ION',
        '\t- **Body**:',
        '\t\t- **Seats**: 5',
        '\t- **Availability Status**: AVAILABLE',
        '\t- **Range**:',
        '\t\t- **Chargetrip Range**:',
        '\t\t\t- **Worst**: 350 km',
        '\t\t\t- **Best**: 500 km',
        '\t- **Region**: Europe, North America',
        '\t- **Purpose**: Personal',
        '\t- **Type**: Sedan',
        '\t- **Media**:',
        '\t\t- **Image URL**: https://tesla.com/model-s.jpg',
        '\t\t- **Thumbnail URL**: https://tesla.com/model-s-thumb.jpg',
      ]);
    });

    it('should handle missing battery type gracefully', () => {
      const vehicleNoBatteryType = {
        ...mockVehicle,
        battery: { ...mockVehicle.battery, type: undefined },
      };
      const result = MappingVehicleUtil.mapVehicleList({
        vehicle: vehicleNoBatteryType as any,
        distanceUnit: mockDistanceUnit as any,
      });

      expect(result).toContain('\t\t- **Type**: Not specified');
    });

    it('should handle missing body seats gracefully', () => {
      const vehicleNoSeats = {
        ...mockVehicle,
        body: {},
      };
      const result = MappingVehicleUtil.mapVehicleList({
        vehicle: vehicleNoSeats as any,
        distanceUnit: mockDistanceUnit as any,
      });

      expect(result).toContain('\t\t- **Seats**: undefined');
    });

    it('should handle missing availability status gracefully', () => {
      const vehicleNoAvailability = {
        ...mockVehicle,
        availability: undefined,
      };
      const result = MappingVehicleUtil.mapVehicleList({
        vehicle: vehicleNoAvailability as any,
        distanceUnit: mockDistanceUnit as any,
      });

      expect(result).toContain('\t- **Availability Status**: Not specified');
    });

    it('should handle missing chargetrip_range gracefully', () => {
      const vehicleNoChargetripRange = {
        ...mockVehicle,
        range: {},
      };
      const result = MappingVehicleUtil.mapVehicleList({
        vehicle: vehicleNoChargetripRange as any,
        distanceUnit: mockDistanceUnit as any,
      });

      expect(result).toContain('\t\t\t- **Worst**: undefined km');
      expect(result).toContain('\t\t\t- **Best**: undefined km');
    });

    it('should handle missing region gracefully', () => {
      const vehicleNoRegion = {
        ...mockVehicle,
        region: [],
      };
      const result = MappingVehicleUtil.mapVehicleList({
        vehicle: vehicleNoRegion as any,
        distanceUnit: mockDistanceUnit as any,
      });

      expect(result).toContain('\t- **Region**: ');
    });

    it('should handle missing purpose and type gracefully', () => {
      const vehicleNoPurposeType = {
        ...mockVehicle,
        purpose: undefined,
        type: undefined,
      };
      const result = MappingVehicleUtil.mapVehicleList({
        vehicle: vehicleNoPurposeType as any,
        distanceUnit: mockDistanceUnit as any,
      });

      expect(result).toContain('\t- **Purpose**: Not specified');
      expect(result).toContain('\t- **Type**: Not specified');
    });

    it('should handle missing media gracefully', () => {
      const vehicleNoMedia = {
        ...mockVehicle,
        media: undefined,
      };
      const result = MappingVehicleUtil.mapVehicleList({
        vehicle: vehicleNoMedia as any,
        distanceUnit: mockDistanceUnit as any,
      });

      expect(result).toContain('\t\t- **Image URL**: No image available');
      expect(result).toContain('\t\t- **Thumbnail URL**: No thumbnail available');
    });

    it('should handle missing naming fields gracefully', () => {
      const vehicleNoNaming = {
        ...mockVehicle,
        naming: {},
      };
      const result = MappingVehicleUtil.mapVehicleList({
        vehicle: vehicleNoNaming as any,
        distanceUnit: mockDistanceUnit as any,
      });

      expect(result[0]).toMatch(
        /- \*\*.*\*\* \(with vehicle ID: vehicle123\) has the following details:/,
      );
      expect(result).toContain('\t- **Make**: undefined');
      expect(result).toContain('\t- **Model**: undefined');
      expect(result).toContain('\t- **Version**: undefined');
    });

    it('should handle missing connectors and adapters gracefully', () => {
      const vehicleNoConnectorsAdapters = { ...mockVehicle, connectors: [], adapters: undefined };
      const result = MappingVehicleUtil.mapVehicleList({
        vehicle: vehicleNoConnectorsAdapters as any,
        distanceUnit: mockDistanceUnit as any,
      });

      expect(result).toContain('\t- **Connectors**:');
      expect(result).not.toContain('\t\t- Unknown of 22 kWh');
      expect(result).not.toContain('\t\t- CHAdeMO of 50 kWh');
      expect(result).not.toContain('\t- **Adapters**:');
    });

    it('should handle missing battery fields gracefully', () => {
      const vehicleNoBattery = { ...mockVehicle, battery: {} };
      const result = MappingVehicleUtil.mapVehicleList({
        vehicle: vehicleNoBattery as any,
        distanceUnit: mockDistanceUnit as any,
      });

      expect(result).toContain('\t\t- **Full Capacity**: undefined kWh');
      expect(result).toContain('\t\t- **Usable Capacity**: undefined kWh');
      expect(result).toContain('\t\t- **Type**: Not specified');
    });

    it('should handle missing body gracefully', () => {
      const vehicleNoBody = { ...mockVehicle, body: undefined };
      const result = MappingVehicleUtil.mapVehicleList({
        vehicle: vehicleNoBody as any,
        distanceUnit: mockDistanceUnit as any,
      });

      expect(result).toContain('\t\t- **Seats**: undefined');
    });

    it('should handle missing range gracefully', () => {
      const vehicleNoRange = { ...mockVehicle, range: undefined };
      const result = MappingVehicleUtil.mapVehicleList({
        vehicle: vehicleNoRange as any,
        distanceUnit: mockDistanceUnit as any,
      });

      expect(result).toContain('\t\t\t- **Worst**: undefined km');
      expect(result).toContain('\t\t\t- **Best**: undefined km');
    });

    it('should handle region as single value', () => {
      const vehicleSingleRegion = { ...mockVehicle, region: ['EU'] };
      const result = MappingVehicleUtil.mapVehicleList({
        vehicle: vehicleSingleRegion as any,
        distanceUnit: mockDistanceUnit as any,
      });

      expect(result).toContain('\t- **Region**: Europe');
    });

    it('should handle region with unknown value', () => {
      const vehicleUnknownRegion = { ...mockVehicle, region: ['XX'] };
      const result = MappingVehicleUtil.mapVehicleList({
        vehicle: vehicleUnknownRegion as any,
        distanceUnit: mockDistanceUnit as any,
      });

      expect(result).toContain('\t- **Region**: Unknown');
    });
  });

  describe('mapVehicle', () => {
    const mockVehicle = {
      id: 'vehicle456',
      naming: {
        make: 'Nissan',
        model: 'Leaf',
        chargetrip_version: '2021',
      },
      drivetrain: {
        type: VehicleDrivetrainType.BEV,
      },
      connectors: [{ standard: 'CHADEMO', power: 50 }],
      adapters: [{ standard: 'CHADEMO', power: 50 }],
      battery: {
        full_kwh: 40,
        usable_kwh: 38,
        type: 'LITHIUM_ION',
      },
      body: {
        seats: 5,
        width: 1.8,
        height: 1.5,
        weight: {
          nominal: 1500,
          minimum: 1400,
          maximal: 1600,
        },
      },
      availability: { status: 'AVAILABLE' },
      performance: {
        acceleration: 7.9,
        top_speed: 144,
      },
      range: {
        provider: 270,
        worst: {
          highway: 200,
          city: 220,
          combined: 210,
        },
        best: {
          highway: 250,
          city: 270,
          combined: 260,
        },
        chargetrip_range: {
          worst: 180,
          best: 250,
        },
      },
      routing: {
        fast_charging_support: true,
      },
      connect: {
        providers: ['ProviderA', 'ProviderB'],
      },
      region: ['EU'],
      purpose: 'Personal',
      type: 'Hatchback',
      heat_pump: {
        is_available: true,
        is_standard_equipment: true,
      },
      media: {
        image: {
          url: 'https://nissan.com/leaf.jpg',
          thumbnail_url: 'https://nissan.com/leaf-thumb.jpg',
        },
      },
    };

    const units = {
      distanceUnit: DistanceUnit.KILOMETER,
      measurementUnit: MeasurementUnit.MILLIMETER,
      weightUnit: WeightUnit.KILOGRAM,
      accelerationUnit: AccelerationUnit.SECONDS_TO_100_KILOMETERS_PER_HOUR,
      speedUnit: SpeedUnit.KILOMETERS_PER_HOUR,
    };

    it('should return a formatted array of vehicle details with all fields', () => {
      const result = MappingVehicleUtil.mapVehicle({
        vehicle: mockVehicle as any,
        ...units,
      });

      expect(result).toEqual([
        '**Nissan Leaf 2021** (vehicle ID: _vehicle456_) has the following details:',
        '- **Make**: Nissan',
        '- **Model**: Leaf',
        '- **Version**: 2021',
        '- **Drivetrain Type**: Battery Electric Vehicle (BEV)',
        '- **Connectors**:',
        '\t- A CHAdeMO of 50 kWh',
        '- **Adapters**:',
        '\t- CHAdeMO of 50 kWh',
        '- **Battery**:',
        '\t- **Full Capacity**: 40 kWh',
        '\t- **Usable Capacity**: 38 kWh',
        '\t- **Type**: LITHIUM ION',
        '- **Body**:',
        '\t- **Seats**: 5',
        '\t- **Width**: 1.8 millimeter',
        '\t- **Height**: 1.5 millimeter',
        '\t- **Weight**: ',
        '\t\t- **Nominal** - 1500 kilogram',
        '\t\t- **Minimum** - 1400 kilogram',
        '\t\t- **Maximal** - 1600 kilogram',
        '- **Availability Status**: AVAILABLE',
        '- **Performance**:',
        '\t- **Acceleration**: 7.9 seconds to 100 kilometers per hour',
        '\t- **Top Speed**: 144 kilometers per hour',
        '- **Range**:',
        '\t- **Provider Range**: 270 kilometer',
        '\t- **Worst Range**:',
        '\t\t- **Highway**: 200 kilometer',
        '\t\t- **City**: 220 kilometer',
        '\t\t- **Combined**: 210 kilometer',
        '\t- **Best Range**:',
        '\t\t- **Highway**: 250 kilometer',
        '\t\t- **City**: 270 kilometer',
        '\t\t- **Combined**: 260 kilometer',
        '\t- **Chargetrip Range**:',
        '\t\t- **Worst**: 180 kilometer',
        '\t\t- **Best**: 250 kilometer',
        '- **Routing**:',
        '\t- **Fast Charging Support**: Yes',
        '- **Connect Providers**:',
        '\t- ProviderA',
        '\t- ProviderB',
        '- **Region**: Europe',
        '- **Purpose**: Personal',
        '- **Type**: Hatchback',
        '- **Heat Pump**: Available (Standard Equipment)',
        '- **Media**:',
        '\t- **Image URL**: https://nissan.com/leaf.jpg',
        '\t- **Thumbnail URL**: https://nissan.com/leaf-thumb.jpg',
      ]);
    });

    it('should handle missing adapters gracefully', () => {
      const vehicleNoAdapters = { ...mockVehicle, adapters: undefined };
      const result = MappingVehicleUtil.mapVehicle({
        vehicle: vehicleNoAdapters as any,
        ...units,
      });
      expect(result).not.toContain('- **Adapters**:');
    });

    it('should handle missing connectors gracefully', () => {
      const vehicleNoConnectors = { ...mockVehicle, connectors: undefined };
      const result = MappingVehicleUtil.mapVehicle({
        vehicle: vehicleNoConnectors as any,
        ...units,
      });
      expect(result).toContain('- **Connectors**:');
    });

    it('should handle missing battery fields gracefully', () => {
      const vehicleNoBattery = { ...mockVehicle, battery: {} };
      const result = MappingVehicleUtil.mapVehicle({
        vehicle: vehicleNoBattery as any,
        ...units,
      });
      expect(result).toContain('\t- **Full Capacity**: undefined kWh');
      expect(result).toContain('\t- **Usable Capacity**: undefined kWh');
      expect(result).toContain('\t- **Type**: Not specified');
    });

    it('should handle missing body gracefully', () => {
      const vehicleNoBody = { ...mockVehicle, body: undefined };
      const result = MappingVehicleUtil.mapVehicle({
        vehicle: vehicleNoBody as any,
        ...units,
      });
      expect(result).toEqual([
        '**Nissan Leaf 2021** (vehicle ID: _vehicle456_) has the following details:',
        '- **Make**: Nissan',
        '- **Model**: Leaf',
        '- **Version**: 2021',
        '- **Drivetrain Type**: Battery Electric Vehicle (BEV)',
        '- **Connectors**:',
        '\t- A CHAdeMO of 50 kWh',
        '- **Adapters**:',
        '\t- CHAdeMO of 50 kWh',
        '- **Battery**:',
        '\t- **Full Capacity**: 40 kWh',
        '\t- **Usable Capacity**: 38 kWh',
        '\t- **Type**: LITHIUM ION',
        '- **Body**:',
        '\t- **Seats**: Not specified',
        '\t- **Width**:  millimeter',
        '\t- **Height**:  millimeter',
        '\t- **Weight**: ',
        '\t\t- **Nominal** -  kilogram',
        '- **Availability Status**: AVAILABLE',
        '- **Performance**:',
        '\t- **Acceleration**: 7.9 seconds to 100 kilometers per hour',
        '\t- **Top Speed**: 144 kilometers per hour',
        '- **Range**:',
        '\t- **Provider Range**: 270 kilometer',
        '\t- **Worst Range**:',
        '\t\t- **Highway**: 200 kilometer',
        '\t\t- **City**: 220 kilometer',
        '\t\t- **Combined**: 210 kilometer',
        '\t- **Best Range**:',
        '\t\t- **Highway**: 250 kilometer',
        '\t\t- **City**: 270 kilometer',
        '\t\t- **Combined**: 260 kilometer',
        '\t- **Chargetrip Range**:',
        '\t\t- **Worst**: 180 kilometer',
        '\t\t- **Best**: 250 kilometer',
        '- **Routing**:',
        '\t- **Fast Charging Support**: Yes',
        '- **Connect Providers**:',
        '\t- ProviderA',
        '\t- ProviderB',
        '- **Region**: Europe',
        '- **Purpose**: Personal',
        '- **Type**: Hatchback',
        '- **Heat Pump**: Available (Standard Equipment)',
        '- **Media**:',
        '\t- **Image URL**: https://nissan.com/leaf.jpg',
        '\t- **Thumbnail URL**: https://nissan.com/leaf-thumb.jpg',
      ]);
    });

    it('should handle missing performance gracefully', () => {
      const vehicleNoPerformance = { ...mockVehicle, performance: undefined };
      const result = MappingVehicleUtil.mapVehicle({
        vehicle: vehicleNoPerformance as any,
        ...units,
      });
      expect(result).toEqual([
        '**Nissan Leaf 2021** (vehicle ID: _vehicle456_) has the following details:',
        '- **Make**: Nissan',
        '- **Model**: Leaf',
        '- **Version**: 2021',
        '- **Drivetrain Type**: Battery Electric Vehicle (BEV)',
        '- **Connectors**:',
        '\t- A CHAdeMO of 50 kWh',
        '- **Adapters**:',
        '\t- CHAdeMO of 50 kWh',
        '- **Battery**:',
        '\t- **Full Capacity**: 40 kWh',
        '\t- **Usable Capacity**: 38 kWh',
        '\t- **Type**: LITHIUM ION',
        '- **Body**:',
        '\t- **Seats**: 5',
        '\t- **Width**: 1.8 millimeter',
        '\t- **Height**: 1.5 millimeter',
        '\t- **Weight**: ',
        '\t\t- **Nominal** - 1500 kilogram',
        '\t\t- **Minimum** - 1400 kilogram',
        '\t\t- **Maximal** - 1600 kilogram',
        '- **Availability Status**: AVAILABLE',
        '- **Performance**:',
        '\t- **Acceleration**:  seconds to 100 kilometers per hour',
        '\t- **Top Speed**:  kilometers per hour',
        '- **Range**:',
        '\t- **Provider Range**: 270 kilometer',
        '\t- **Worst Range**:',
        '\t\t- **Highway**: 200 kilometer',
        '\t\t- **City**: 220 kilometer',
        '\t\t- **Combined**: 210 kilometer',
        '\t- **Best Range**:',
        '\t\t- **Highway**: 250 kilometer',
        '\t\t- **City**: 270 kilometer',
        '\t\t- **Combined**: 260 kilometer',
        '\t- **Chargetrip Range**:',
        '\t\t- **Worst**: 180 kilometer',
        '\t\t- **Best**: 250 kilometer',
        '- **Routing**:',
        '\t- **Fast Charging Support**: Yes',
        '- **Connect Providers**:',
        '\t- ProviderA',
        '\t- ProviderB',
        '- **Region**: Europe',
        '- **Purpose**: Personal',
        '- **Type**: Hatchback',
        '- **Heat Pump**: Available (Standard Equipment)',
        '- **Media**:',
        '\t- **Image URL**: https://nissan.com/leaf.jpg',
        '\t- **Thumbnail URL**: https://nissan.com/leaf-thumb.jpg',
      ]);
    });

    it('should handle missing range gracefully', () => {
      const vehicleNoRange = { ...mockVehicle, range: undefined };
      const result = MappingVehicleUtil.mapVehicle({
        vehicle: vehicleNoRange as any,
        ...units,
      });
      expect(result).toEqual([
        '**Nissan Leaf 2021** (vehicle ID: _vehicle456_) has the following details:',
        '- **Make**: Nissan',
        '- **Model**: Leaf',
        '- **Version**: 2021',
        '- **Drivetrain Type**: Battery Electric Vehicle (BEV)',
        '- **Connectors**:',
        '\t- A CHAdeMO of 50 kWh',
        '- **Adapters**:',
        '\t- CHAdeMO of 50 kWh',
        '- **Battery**:',
        '\t- **Full Capacity**: 40 kWh',
        '\t- **Usable Capacity**: 38 kWh',
        '\t- **Type**: LITHIUM ION',
        '- **Body**:',
        '\t- **Seats**: 5',
        '\t- **Width**: 1.8 millimeter',
        '\t- **Height**: 1.5 millimeter',
        '\t- **Weight**: ',
        '\t\t- **Nominal** - 1500 kilogram',
        '\t\t- **Minimum** - 1400 kilogram',
        '\t\t- **Maximal** - 1600 kilogram',
        '- **Availability Status**: AVAILABLE',
        '- **Performance**:',
        '\t- **Acceleration**: 7.9 seconds to 100 kilometers per hour',
        '\t- **Top Speed**: 144 kilometers per hour',
        '- **Range**:',
        '\t- **Provider Range**:  kilometer',
        '\t- **Worst Range**:',
        '\t\t- **Highway**:  kilometer',
        '\t\t- **City**:  kilometer',
        '\t\t- **Combined**:  kilometer',
        '\t- **Best Range**:',
        '\t\t- **Highway**:  kilometer',
        '\t\t- **City**:  kilometer',
        '\t\t- **Combined**:  kilometer',
        '\t- **Chargetrip Range**:',
        '\t\t- **Worst**:  kilometer',
        '\t\t- **Best**:  kilometer',
        '- **Routing**:',
        '\t- **Fast Charging Support**: Yes',
        '- **Connect Providers**:',
        '\t- ProviderA',
        '\t- ProviderB',
        '- **Region**: Europe',
        '- **Purpose**: Personal',
        '- **Type**: Hatchback',
        '- **Heat Pump**: Available (Standard Equipment)',
        '- **Media**:',
        '\t- **Image URL**: https://nissan.com/leaf.jpg',
        '\t- **Thumbnail URL**: https://nissan.com/leaf-thumb.jpg',
      ]);
    });

    it('should handle missing routing gracefully', () => {
      const vehicleNoRouting = { ...mockVehicle, routing: undefined };
      const result = MappingVehicleUtil.mapVehicle({
        vehicle: vehicleNoRouting as any,
        ...units,
      });
      expect(result).toContain('\t- **Fast Charging Support**: No');
    });

    it('should handle missing connect providers gracefully', () => {
      const vehicleNoConnect = { ...mockVehicle, connect: undefined };
      const result = MappingVehicleUtil.mapVehicle({
        vehicle: vehicleNoConnect as any,
        ...units,
      });
      expect(result).not.toContain('- **Connect Providers**:');
    });

    it('should handle missing region gracefully', () => {
      const vehicleNoRegion = { ...mockVehicle, region: [] };
      const result = MappingVehicleUtil.mapVehicle({
        vehicle: vehicleNoRegion as any,
        ...units,
      });
      expect(result).toContain('- **Region**: ');
    });

    it('should handle missing purpose and type gracefully', () => {
      const vehicleNoPurposeType = { ...mockVehicle, purpose: undefined, type: undefined };
      const result = MappingVehicleUtil.mapVehicle({
        vehicle: vehicleNoPurposeType as any,
        ...units,
      });
      expect(result).toContain('- **Purpose**: Not specified');
      expect(result).toContain('- **Type**: Not specified');
    });

    it('should handle missing heat pump gracefully', () => {
      const vehicleNoHeatPump = { ...mockVehicle, heat_pump: undefined };
      const result = MappingVehicleUtil.mapVehicle({
        vehicle: vehicleNoHeatPump as any,
        ...units,
      });
      expect(result).toContain('- **Heat Pump**: Not available');
    });

    it('should handle missing media gracefully', () => {
      const vehicleNoMedia = { ...mockVehicle, media: undefined };
      const result = MappingVehicleUtil.mapVehicle({
        vehicle: vehicleNoMedia as any,
        ...units,
      });
      expect(result).toContain('\t- **Image URL**: No image available');
      expect(result).toContain('\t- **Thumbnail URL**: No thumbnail available');
    });

    it('should indent output when indent is provided', () => {
      const result = MappingVehicleUtil.mapVehicle({
        vehicle: mockVehicle as any,
        ...units,
        indent: 2,
      });
      expect(result[0]).toMatch(
        /^\t\t\*\*Nissan Leaf 2021\*\* \(vehicle ID: _vehicle456_\) has the following details:/,
      );
    });

    it('should handle missing naming fields gracefully', () => {
      const vehicleNoNaming = { ...mockVehicle, naming: {} };
      const result = MappingVehicleUtil.mapVehicle({
        vehicle: vehicleNoNaming as any,
        ...units,
      });
      expect(result[0]).toMatch(
        /\*\*.*\*\* \(vehicle ID: _vehicle456_\) has the following details:/,
      );
      expect(result).toContain('- **Make**: undefined');
      expect(result).toContain('- **Model**: undefined');
      expect(result).toContain('- **Version**: undefined');
    });

    it('should handle missing adapters and connectors gracefully', () => {
      const vehicleNoAdaptersConnectors = {
        ...mockVehicle,
        adapters: undefined,
        connectors: undefined,
      };
      const result = MappingVehicleUtil.mapVehicle({
        vehicle: vehicleNoAdaptersConnectors as any,
        ...units,
      });
      expect(result).toContain('- **Connectors**:');
      expect(result).not.toContain('- **Adapters**:');
    });

    it('should handle missing body weight fields gracefully', () => {
      const vehicleNoBodyWeight = { ...mockVehicle, body: { seats: 5, width: 1.8, height: 1.5 } };
      const result = MappingVehicleUtil.mapVehicle({
        vehicle: vehicleNoBodyWeight as any,
        ...units,
      });
      expect(result).toEqual([
        '**Nissan Leaf 2021** (vehicle ID: _vehicle456_) has the following details:',
        '- **Make**: Nissan',
        '- **Model**: Leaf',
        '- **Version**: 2021',
        '- **Drivetrain Type**: Battery Electric Vehicle (BEV)',
        '- **Connectors**:',
        '\t- A CHAdeMO of 50 kWh',
        '- **Adapters**:',
        '\t- CHAdeMO of 50 kWh',
        '- **Battery**:',
        '\t- **Full Capacity**: 40 kWh',
        '\t- **Usable Capacity**: 38 kWh',
        '\t- **Type**: LITHIUM ION',
        '- **Body**:',
        '\t- **Seats**: 5',
        '\t- **Width**: 1.8 millimeter',
        '\t- **Height**: 1.5 millimeter',
        '\t- **Weight**: ',
        '\t\t- **Nominal** -  kilogram',
        '- **Availability Status**: AVAILABLE',
        '- **Performance**:',
        '\t- **Acceleration**: 7.9 seconds to 100 kilometers per hour',
        '\t- **Top Speed**: 144 kilometers per hour',
        '- **Range**:',
        '\t- **Provider Range**: 270 kilometer',
        '\t- **Worst Range**:',
        '\t\t- **Highway**: 200 kilometer',
        '\t\t- **City**: 220 kilometer',
        '\t\t- **Combined**: 210 kilometer',
        '\t- **Best Range**:',
        '\t\t- **Highway**: 250 kilometer',
        '\t\t- **City**: 270 kilometer',
        '\t\t- **Combined**: 260 kilometer',
        '\t- **Chargetrip Range**:',
        '\t\t- **Worst**: 180 kilometer',
        '\t\t- **Best**: 250 kilometer',
        '- **Routing**:',
        '\t- **Fast Charging Support**: Yes',
        '- **Connect Providers**:',
        '\t- ProviderA',
        '\t- ProviderB',
        '- **Region**: Europe',
        '- **Purpose**: Personal',
        '- **Type**: Hatchback',
        '- **Heat Pump**: Available (Standard Equipment)',
        '- **Media**:',
        '\t- **Image URL**: https://nissan.com/leaf.jpg',
        '\t- **Thumbnail URL**: https://nissan.com/leaf-thumb.jpg',
      ]);
    });

    it('should handle missing body fields gracefully', () => {
      const vehicleBodyEmpty = { ...mockVehicle, body: {} };
      const result = MappingVehicleUtil.mapVehicle({
        vehicle: vehicleBodyEmpty as any,
        ...units,
      });
      expect(result).toEqual([
        '**Nissan Leaf 2021** (vehicle ID: _vehicle456_) has the following details:',
        '- **Make**: Nissan',
        '- **Model**: Leaf',
        '- **Version**: 2021',
        '- **Drivetrain Type**: Battery Electric Vehicle (BEV)',
        '- **Connectors**:',
        '\t- A CHAdeMO of 50 kWh',
        '- **Adapters**:',
        '\t- CHAdeMO of 50 kWh',
        '- **Battery**:',
        '\t- **Full Capacity**: 40 kWh',
        '\t- **Usable Capacity**: 38 kWh',
        '\t- **Type**: LITHIUM ION',
        '- **Body**:',
        '\t- **Seats**: Not specified',
        '\t- **Width**:  millimeter',
        '\t- **Height**:  millimeter',
        '\t- **Weight**: ',
        '\t\t- **Nominal** -  kilogram',
        '- **Availability Status**: AVAILABLE',
        '- **Performance**:',
        '\t- **Acceleration**: 7.9 seconds to 100 kilometers per hour',
        '\t- **Top Speed**: 144 kilometers per hour',
        '- **Range**:',
        '\t- **Provider Range**: 270 kilometer',
        '\t- **Worst Range**:',
        '\t\t- **Highway**: 200 kilometer',
        '\t\t- **City**: 220 kilometer',
        '\t\t- **Combined**: 210 kilometer',
        '\t- **Best Range**:',
        '\t\t- **Highway**: 250 kilometer',
        '\t\t- **City**: 270 kilometer',
        '\t\t- **Combined**: 260 kilometer',
        '\t- **Chargetrip Range**:',
        '\t\t- **Worst**: 180 kilometer',
        '\t\t- **Best**: 250 kilometer',
        '- **Routing**:',
        '\t- **Fast Charging Support**: Yes',
        '- **Connect Providers**:',
        '\t- ProviderA',
        '\t- ProviderB',
        '- **Region**: Europe',
        '- **Purpose**: Personal',
        '- **Type**: Hatchback',
        '- **Heat Pump**: Available (Standard Equipment)',
        '- **Media**:',
        '\t- **Image URL**: https://nissan.com/leaf.jpg',
        '\t- **Thumbnail URL**: https://nissan.com/leaf-thumb.jpg',
      ]);
    });

    it('should handle missing availability status gracefully', () => {
      const vehicleNoAvailability = { ...mockVehicle, availability: undefined };
      const result = MappingVehicleUtil.mapVehicle({
        vehicle: vehicleNoAvailability as any,
        ...units,
      });
      expect(result).toContain('- **Availability Status**: Not specified');
    });

    it('should handle missing performance fields gracefully', () => {
      const vehiclePerformanceEmpty = { ...mockVehicle, performance: {} };
      const result = MappingVehicleUtil.mapVehicle({
        vehicle: vehiclePerformanceEmpty as any,
        ...units,
      });
      expect(result).toEqual([
        '**Nissan Leaf 2021** (vehicle ID: _vehicle456_) has the following details:',
        '- **Make**: Nissan',
        '- **Model**: Leaf',
        '- **Version**: 2021',
        '- **Drivetrain Type**: Battery Electric Vehicle (BEV)',
        '- **Connectors**:',
        '\t- A CHAdeMO of 50 kWh',
        '- **Adapters**:',
        '\t- CHAdeMO of 50 kWh',
        '- **Battery**:',
        '\t- **Full Capacity**: 40 kWh',
        '\t- **Usable Capacity**: 38 kWh',
        '\t- **Type**: LITHIUM ION',
        '- **Body**:',
        '\t- **Seats**: 5',
        '\t- **Width**: 1.8 millimeter',
        '\t- **Height**: 1.5 millimeter',
        '\t- **Weight**: ',
        '\t\t- **Nominal** - 1500 kilogram',
        '\t\t- **Minimum** - 1400 kilogram',
        '\t\t- **Maximal** - 1600 kilogram',
        '- **Availability Status**: AVAILABLE',
        '- **Performance**:',
        '\t- **Acceleration**:  seconds to 100 kilometers per hour',
        '\t- **Top Speed**:  kilometers per hour',
        '- **Range**:',
        '\t- **Provider Range**: 270 kilometer',
        '\t- **Worst Range**:',
        '\t\t- **Highway**: 200 kilometer',
        '\t\t- **City**: 220 kilometer',
        '\t\t- **Combined**: 210 kilometer',
        '\t- **Best Range**:',
        '\t\t- **Highway**: 250 kilometer',
        '\t\t- **City**: 270 kilometer',
        '\t\t- **Combined**: 260 kilometer',
        '\t- **Chargetrip Range**:',
        '\t\t- **Worst**: 180 kilometer',
        '\t\t- **Best**: 250 kilometer',
        '- **Routing**:',
        '\t- **Fast Charging Support**: Yes',
        '- **Connect Providers**:',
        '\t- ProviderA',
        '\t- ProviderB',
        '- **Region**: Europe',
        '- **Purpose**: Personal',
        '- **Type**: Hatchback',
        '- **Heat Pump**: Available (Standard Equipment)',
        '- **Media**:',
        '\t- **Image URL**: https://nissan.com/leaf.jpg',
        '\t- **Thumbnail URL**: https://nissan.com/leaf-thumb.jpg',
      ]);
    });

    it('should handle missing range fields gracefully', () => {
      const vehicleRangeEmpty = { ...mockVehicle, range: {} };
      const result = MappingVehicleUtil.mapVehicle({
        vehicle: vehicleRangeEmpty as any,
        ...units,
      });
      expect(result).toEqual([
        '**Nissan Leaf 2021** (vehicle ID: _vehicle456_) has the following details:',
        '- **Make**: Nissan',
        '- **Model**: Leaf',
        '- **Version**: 2021',
        '- **Drivetrain Type**: Battery Electric Vehicle (BEV)',
        '- **Connectors**:',
        '\t- A CHAdeMO of 50 kWh',
        '- **Adapters**:',
        '\t- CHAdeMO of 50 kWh',
        '- **Battery**:',
        '\t- **Full Capacity**: 40 kWh',
        '\t- **Usable Capacity**: 38 kWh',
        '\t- **Type**: LITHIUM ION',
        '- **Body**:',
        '\t- **Seats**: 5',
        '\t- **Width**: 1.8 millimeter',
        '\t- **Height**: 1.5 millimeter',
        '\t- **Weight**: ',
        '\t\t- **Nominal** - 1500 kilogram',
        '\t\t- **Minimum** - 1400 kilogram',
        '\t\t- **Maximal** - 1600 kilogram',
        '- **Availability Status**: AVAILABLE',
        '- **Performance**:',
        '\t- **Acceleration**: 7.9 seconds to 100 kilometers per hour',
        '\t- **Top Speed**: 144 kilometers per hour',
        '- **Range**:',
        '\t- **Provider Range**:  kilometer',
        '\t- **Worst Range**:',
        '\t\t- **Highway**:  kilometer',
        '\t\t- **City**:  kilometer',
        '\t\t- **Combined**:  kilometer',
        '\t- **Best Range**:',
        '\t\t- **Highway**:  kilometer',
        '\t\t- **City**:  kilometer',
        '\t\t- **Combined**:  kilometer',
        '\t- **Chargetrip Range**:',
        '\t\t- **Worst**:  kilometer',
        '\t\t- **Best**:  kilometer',
        '- **Routing**:',
        '\t- **Fast Charging Support**: Yes',
        '- **Connect Providers**:',
        '\t- ProviderA',
        '\t- ProviderB',
        '- **Region**: Europe',
        '- **Purpose**: Personal',
        '- **Type**: Hatchback',
        '- **Heat Pump**: Available (Standard Equipment)',
        '- **Media**:',
        '\t- **Image URL**: https://nissan.com/leaf.jpg',
        '\t- **Thumbnail URL**: https://nissan.com/leaf-thumb.jpg',
      ]);
    });

    it('should handle missing worst and best range gracefully', () => {
      const vehicleNoWorstBest = { ...mockVehicle, range: { provider: 270 } };
      const result = MappingVehicleUtil.mapVehicle({
        vehicle: vehicleNoWorstBest as any,
        ...units,
      });
      expect(result).toEqual([
        '**Nissan Leaf 2021** (vehicle ID: _vehicle456_) has the following details:',
        '- **Make**: Nissan',
        '- **Model**: Leaf',
        '- **Version**: 2021',
        '- **Drivetrain Type**: Battery Electric Vehicle (BEV)',
        '- **Connectors**:',
        '\t- A CHAdeMO of 50 kWh',
        '- **Adapters**:',
        '\t- CHAdeMO of 50 kWh',
        '- **Battery**:',
        '\t- **Full Capacity**: 40 kWh',
        '\t- **Usable Capacity**: 38 kWh',
        '\t- **Type**: LITHIUM ION',
        '- **Body**:',
        '\t- **Seats**: 5',
        '\t- **Width**: 1.8 millimeter',
        '\t- **Height**: 1.5 millimeter',
        '\t- **Weight**: ',
        '\t\t- **Nominal** - 1500 kilogram',
        '\t\t- **Minimum** - 1400 kilogram',
        '\t\t- **Maximal** - 1600 kilogram',
        '- **Availability Status**: AVAILABLE',
        '- **Performance**:',
        '\t- **Acceleration**: 7.9 seconds to 100 kilometers per hour',
        '\t- **Top Speed**: 144 kilometers per hour',
        '- **Range**:',
        '\t- **Provider Range**: 270 kilometer',
        '\t- **Worst Range**:',
        '\t\t- **Highway**:  kilometer',
        '\t\t- **City**:  kilometer',
        '\t\t- **Combined**:  kilometer',
        '\t- **Best Range**:',
        '\t\t- **Highway**:  kilometer',
        '\t\t- **City**:  kilometer',
        '\t\t- **Combined**:  kilometer',
        '\t- **Chargetrip Range**:',
        '\t\t- **Worst**:  kilometer',
        '\t\t- **Best**:  kilometer',
        '- **Routing**:',
        '\t- **Fast Charging Support**: Yes',
        '- **Connect Providers**:',
        '\t- ProviderA',
        '\t- ProviderB',
        '- **Region**: Europe',
        '- **Purpose**: Personal',
        '- **Type**: Hatchback',
        '- **Heat Pump**: Available (Standard Equipment)',
        '- **Media**:',
        '\t- **Image URL**: https://nissan.com/leaf.jpg',
        '\t- **Thumbnail URL**: https://nissan.com/leaf-thumb.jpg',
      ]);
    });

    it('should handle missing chargetrip_range gracefully', () => {
      const vehicleNoChargetripRange = {
        ...mockVehicle,
        range: { ...mockVehicle.range, chargetrip_range: undefined },
      };
      const result = MappingVehicleUtil.mapVehicle({
        vehicle: vehicleNoChargetripRange as any,
        ...units,
      });
      expect(result).toEqual([
        '**Nissan Leaf 2021** (vehicle ID: _vehicle456_) has the following details:',
        '- **Make**: Nissan',
        '- **Model**: Leaf',
        '- **Version**: 2021',
        '- **Drivetrain Type**: Battery Electric Vehicle (BEV)',
        '- **Connectors**:',
        '\t- A CHAdeMO of 50 kWh',
        '- **Adapters**:',
        '\t- CHAdeMO of 50 kWh',
        '- **Battery**:',
        '\t- **Full Capacity**: 40 kWh',
        '\t- **Usable Capacity**: 38 kWh',
        '\t- **Type**: LITHIUM ION',
        '- **Body**:',
        '\t- **Seats**: 5',
        '\t- **Width**: 1.8 millimeter',
        '\t- **Height**: 1.5 millimeter',
        '\t- **Weight**: ',
        '\t\t- **Nominal** - 1500 kilogram',
        '\t\t- **Minimum** - 1400 kilogram',
        '\t\t- **Maximal** - 1600 kilogram',
        '- **Availability Status**: AVAILABLE',
        '- **Performance**:',
        '\t- **Acceleration**: 7.9 seconds to 100 kilometers per hour',
        '\t- **Top Speed**: 144 kilometers per hour',
        '- **Range**:',
        '\t- **Provider Range**: 270 kilometer',
        '\t- **Worst Range**:',
        '\t\t- **Highway**: 200 kilometer',
        '\t\t- **City**: 220 kilometer',
        '\t\t- **Combined**: 210 kilometer',
        '\t- **Best Range**:',
        '\t\t- **Highway**: 250 kilometer',
        '\t\t- **City**: 270 kilometer',
        '\t\t- **Combined**: 260 kilometer',
        '\t- **Chargetrip Range**:',
        '\t\t- **Worst**:  kilometer',
        '\t\t- **Best**:  kilometer',
        '- **Routing**:',
        '\t- **Fast Charging Support**: Yes',
        '- **Connect Providers**:',
        '\t- ProviderA',
        '\t- ProviderB',
        '- **Region**: Europe',
        '- **Purpose**: Personal',
        '- **Type**: Hatchback',
        '- **Heat Pump**: Available (Standard Equipment)',
        '- **Media**:',
        '\t- **Image URL**: https://nissan.com/leaf.jpg',
        '\t- **Thumbnail URL**: https://nissan.com/leaf-thumb.jpg',
      ]);
    });

    it('should handle missing routing fast_charging_support gracefully', () => {
      const vehicleNoFastCharging = { ...mockVehicle, routing: {} };
      const result = MappingVehicleUtil.mapVehicle({
        vehicle: vehicleNoFastCharging as any,
        ...units,
      });
      expect(result).toContain('\t- **Fast Charging Support**: No');
    });

    it('should handle missing connect.providers gracefully', () => {
      const vehicleNoConnectProviders = { ...mockVehicle, connect: { providers: [] } };
      const result = MappingVehicleUtil.mapVehicle({
        vehicle: vehicleNoConnectProviders as any,
        ...units,
      });
      expect(result).not.toContain('- **Connect Providers**:');
    });

    it('should handle region as single value', () => {
      const vehicleSingleRegion = { ...mockVehicle, region: ['EU'] };
      const result = MappingVehicleUtil.mapVehicle({
        vehicle: vehicleSingleRegion as any,
        ...units,
      });
      expect(result).toContain('- **Region**: Europe');
    });

    it('should handle region with unknown value', () => {
      const vehicleUnknownRegion = { ...mockVehicle, region: ['XX'] };
      const result = MappingVehicleUtil.mapVehicle({
        vehicle: vehicleUnknownRegion as any,
        ...units,
      });
      expect(result).toContain('- **Region**: Unknown');
    });

    it('should handle missing region gracefully', () => {
      const vehicleNoRegion = { ...mockVehicle, region: [] };
      const result = MappingVehicleUtil.mapVehicle({
        vehicle: vehicleNoRegion as any,
        ...units,
      });
      expect(result).toContain('- **Region**: ');
    });

    it('should handle missing purpose and type gracefully', () => {
      const vehicleNoPurposeType = { ...mockVehicle, purpose: undefined, type: undefined };
      const result = MappingVehicleUtil.mapVehicle({
        vehicle: vehicleNoPurposeType as any,
        ...units,
      });
      expect(result).toContain('- **Purpose**: Not specified');
      expect(result).toContain('- **Type**: Not specified');
    });

    it('should handle missing heat pump fields gracefully', () => {
      const vehicleHeatPumpEmpty = { ...mockVehicle, heat_pump: {} };
      const result = MappingVehicleUtil.mapVehicle({
        vehicle: vehicleHeatPumpEmpty as any,
        ...units,
      });
      expect(result).toContain('- **Heat Pump**: Not available');
    });

    it('should handle missing media fields gracefully', () => {
      const vehicleMediaEmpty = { ...mockVehicle, media: { image: {} } };
      const result = MappingVehicleUtil.mapVehicle({
        vehicle: vehicleMediaEmpty as any,
        ...units,
      });
      expect(result).toContain('\t- **Image URL**: No image available');
      expect(result).toContain('\t- **Thumbnail URL**: No thumbnail available');
    });

    it('should handle missing media object gracefully', () => {
      const vehicleNoMediaObj = { ...mockVehicle, media: undefined };
      const result = MappingVehicleUtil.mapVehicle({
        vehicle: vehicleNoMediaObj as any,
        ...units,
      });
      expect(result).toContain('\t- **Image URL**: No image available');
      expect(result).toContain('\t- **Thumbnail URL**: No thumbnail available');
    });
  });
});
