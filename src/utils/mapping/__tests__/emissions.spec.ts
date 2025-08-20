import { EmissionUnit } from '@chargetrip/types';
import { MappingEmissionsUtil } from '../emissions';

describe('MappingEmissionsUtil', () => {
  describe('mapEmissions', () => {
    const emissionsMock = {
      co2e_saved: 100,
      gasoline_vehicle: {
        total: 200,
        iso_14083_2023: 150,
      },
      diesel_vehicle: {
        total: 300,
        iso_14083_2023: 250,
      },
      route_vehicle: {
        total: 400,
        iso_14083_2023: 350,
      },
    };

    it('should map emissions data correctly with default indent', () => {
      const result = MappingEmissionsUtil.mapEmissions({
        routeId: 'route-1',
        routeDetailsId: 'details-1',
        emissions: emissionsMock,
        emissionUnit: EmissionUnit.GRAM,
      });

      expect(result).toEqual([
        'Emissions for route with ID **route-1** (details ID details-1) has the following details:',
        '- **CO2e Saved**: 100 gram',
        '- **Gasoline Vehicle Emissions**:',
        '\t- Total: 200 gram',
        '\t- ISO 14083: 150 gram',
        '- **Diesel Vehicle Emissions**:',
        '\t- Total: 300 gram',
        '\t- ISO 14083: 250 gram',
        '- **Route Vehicle Emissions**:',
        '\t- Total: 400 gram',
        '\t- ISO 14083: 350 gram',
      ]);
    });

    it('should map emissions data correctly with custom indent', () => {
      const result = MappingEmissionsUtil.mapEmissions({
        routeId: 'route-2',
        routeDetailsId: 'details-2',
        emissions: emissionsMock,
        emissionUnit: EmissionUnit.GRAM,
        indent: 2,
      });

      expect(result[0].startsWith('\t\t')).toBe(true);
      expect(result[1]).toContain('100 gram');
      expect(result[3]).toContain('200 gram');
    });

    it('should use empty string for indent when indent is 0', () => {
      const result = MappingEmissionsUtil.mapEmissions({
        routeId: 'route-4',
        routeDetailsId: 'details-4',
        emissions: emissionsMock,
        emissionUnit: EmissionUnit.GRAM,
        indent: 0,
      });

      expect(result[0].startsWith('Emissions')).toBe(true);
    });

    it('should handle zero emissions values', () => {
      const zeroEmissionsMock = {
        co2e_saved: 0,
        gasoline_vehicle: {
          total: 0,
          iso_14083_2023: 0,
        },
        diesel_vehicle: {
          total: 0,
          iso_14083_2023: 0,
        },
        route_vehicle: {
          total: 0,
          iso_14083_2023: 0,
        },
      };

      const result = MappingEmissionsUtil.mapEmissions({
        routeId: 'route-3',
        routeDetailsId: 'details-3',
        emissions: zeroEmissionsMock,
        emissionUnit: EmissionUnit.GRAM,
      });

      expect(result).toEqual([
        'Emissions for route with ID **route-3** (details ID details-3) has the following details:',
        '- **CO2e Saved**: 0 gram',
        '- **Gasoline Vehicle Emissions**:',
        '\t- Total: 0 gram',
        '\t- ISO 14083: 0 gram',
        '- **Diesel Vehicle Emissions**:',
        '\t- Total: 0 gram',
        '\t- ISO 14083: 0 gram',
        '- **Route Vehicle Emissions**:',
        '\t- Total: 0 gram',
        '\t- ISO 14083: 0 gram',
      ]);
    });

    it('should handle negative emissions values', () => {
      const negativeEmissionsMock = {
        co2e_saved: -10,
        gasoline_vehicle: {
          total: -20,
          iso_14083_2023: -15,
        },
        diesel_vehicle: {
          total: -30,
          iso_14083_2023: -25,
        },
        route_vehicle: {
          total: -40,
          iso_14083_2023: -35,
        },
      };

      const result = MappingEmissionsUtil.mapEmissions({
        routeId: 'route-5',
        routeDetailsId: 'details-5',
        emissions: negativeEmissionsMock,
        emissionUnit: EmissionUnit.GRAM,
      });

      expect(result).toEqual([
        'Emissions for route with ID **route-5** (details ID details-5) has the following details:',
        '- **CO2e Saved**: -10 gram',
        '- **Gasoline Vehicle Emissions**:',
        '\t- Total: -20 gram',
        '\t- ISO 14083: -15 gram',
        '- **Diesel Vehicle Emissions**:',
        '\t- Total: -30 gram',
        '\t- ISO 14083: -25 gram',
        '- **Route Vehicle Emissions**:',
        '\t- Total: -40 gram',
        '\t- ISO 14083: -35 gram',
      ]);
    });

    it('should handle negative emissions values for imperial system', () => {
      const negativeEmissionsMock = {
        co2e_saved: -10,
        gasoline_vehicle: {
          total: -20,
          iso_14083_2023: -15,
        },
        diesel_vehicle: {
          total: -30,
          iso_14083_2023: -25,
        },
        route_vehicle: {
          total: -40,
          iso_14083_2023: -35,
        },
      };

      const result = MappingEmissionsUtil.mapEmissions({
        routeId: 'route-5',
        routeDetailsId: 'details-5',
        emissions: negativeEmissionsMock,
        emissionUnit: EmissionUnit.OUNCE,
      });

      expect(result).toEqual([
        'Emissions for route with ID **route-5** (details ID details-5) has the following details:',
        '- **CO2e Saved**: -10 ounce',
        '- **Gasoline Vehicle Emissions**:',
        '\t- Total: -20 ounce',
        '\t- ISO 14083: -15 ounce',
        '- **Diesel Vehicle Emissions**:',
        '\t- Total: -30 ounce',
        '\t- ISO 14083: -25 ounce',
        '- **Route Vehicle Emissions**:',
        '\t- Total: -40 ounce',
        '\t- ISO 14083: -35 ounce',
      ]);
    });

    it('should handle large indent values', () => {
      const result = MappingEmissionsUtil.mapEmissions({
        routeId: 'route-6',
        routeDetailsId: 'details-6',
        emissions: emissionsMock,
        emissionUnit: EmissionUnit.GRAM,
        indent: 5,
      });

      expect(result[0].startsWith('\t\t\t\t\t')).toBe(true);
      expect(result[2].startsWith('\t\t\t\t\t-')).toBe(true);
    });

    it('should handle different emission units', () => {
      const result = MappingEmissionsUtil.mapEmissions({
        routeId: 'route-7',
        routeDetailsId: 'details-7',
        emissions: emissionsMock,
        emissionUnit: EmissionUnit.GRAM,
      });

      expect(result[1]).toContain('100 gram');
      expect(result[3]).toContain('200 gram');
    });

    it('should return an array of strings with correct length', () => {
      const result = MappingEmissionsUtil.mapEmissions({
        routeId: 'route-8',
        routeDetailsId: 'details-8',
        emissions: emissionsMock,
        emissionUnit: EmissionUnit.GRAM,
      });

      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(11);
    });
  });
});
