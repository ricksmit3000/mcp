import {
  Address,
  ConnectorType,
  Contact,
  OCPIEnergyMix,
  OCPIEnergySourceCategory,
} from '@chargetrip/types';
import { MappingUtil } from '../util';

describe('MappingUtil', () => {
  describe('mapConnectorType', () => {
    it('should return the mapping for CHADEMO', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.CHADEMO)).toEqual('CHAdeMO');
    });

    it('should return the mapping for CHAOJI', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.CHAOJI)).toEqual('CHAOJI');
    });

    it('should return the mapping for DOMESTIC_A', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.DOMESTIC_A)).toEqual(
        'Standard/Domestic household, type "A", NEMA 1-15, 2 pins (DOMESTIC_A)',
      );
    });

    it('should return the mapping for DOMESTIC_B', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.DOMESTIC_B)).toEqual(
        'Standard/Domestic household, type "B", NEMA 5-15, 3 pins (DOMESTIC_B)',
      );
    });

    it('should return the mapping for DOMESTIC_C', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.DOMESTIC_C)).toEqual(
        'Standard/Domestic household, type "C", CEE 7/17, 2 pins (DOMESTIC_C)',
      );
    });

    it('should return the mapping for DOMESTIC_D', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.DOMESTIC_D)).toEqual(
        'Standard/Domestic household, type "D", 3 pin (DOMESTIC_D)',
      );
    });

    it('should return the mapping for DOMESTIC_E', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.DOMESTIC_E)).toEqual(
        'Standard/Domestic household, type "E", CEE 7/5 3 pins (DOMESTIC_E)',
      );
    });

    it('should return the mapping for DOMESTIC_F', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.DOMESTIC_F)).toEqual(
        'Standard/Domestic household, type "F", CEE 7/4, Schuko, 3 pins (DOMESTIC_F)',
      );
    });

    it('should return the mapping for DOMESTIC_G', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.DOMESTIC_G)).toEqual(
        'Standard/Domestic household, type "G", BS 1363, Commonwealth, 3 pins (DOMESTIC_G)',
      );
    });

    it('should return the mapping for DOMESTIC_H', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.DOMESTIC_H)).toEqual(
        'Standard/Domestic household, type "H", SI-32, 3 pins (DOMESTIC_H)',
      );
    });

    it('should return the mapping for DOMESTIC_I', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.DOMESTIC_I)).toEqual(
        'Standard/Domestic household, type "I", AS 3112, 3 pins (DOMESTIC_I)',
      );
    });

    it('should return the mapping for DOMESTIC_J', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.DOMESTIC_J)).toEqual(
        'Standard/Domestic household, type "J", SEV 1011, 3 pins (DOMESTIC_J)',
      );
    });

    it('should return the mapping for DOMESTIC_K', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.DOMESTIC_K)).toEqual(
        'Standard/Domestic household, type "K", DS 60884-2-D1, 3 pins (DOMESTIC_K)',
      );
    });

    it('should return the mapping for DOMESTIC_L', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.DOMESTIC_L)).toEqual(
        'Standard/Domestic household, type "L", CEI 23-16-VII, 3 pins (DOMESTIC_L)',
      );
    });

    it('should return the mapping for DOMESTIC_M', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.DOMESTIC_M)).toEqual(
        'Standard/Domestic household, type "M", BS 546, 3 pins (DOMESTIC_M)',
      );
    });

    it('should return the mapping for DOMESTIC_N', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.DOMESTIC_N)).toEqual(
        'Standard/Domestic household, type "N", NBR 14136, 3 pins (DOMESTIC_N)',
      );
    });

    it('should return the mapping for DOMESTIC_O', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.DOMESTIC_O)).toEqual(
        'Standard/Domestic household, type "O", TIS 166-2549, 3 pins (DOMESTIC_O)',
      );
    });

    it('should return the mapping for GB_T', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.GB_T)).toEqual(
        'Guobiao GB/T 20234.2 (GB_T)',
      );
    });

    it('should return the mapping for IEC_60309_2_single_16', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.IEC_60309_2_SINGLE_16)).toEqual(
        'IEC 60309-2 Industrial Connector single phase 16 amperes (usually blue) (IEC_60309_2_single_16)',
      );
    });

    it('should return the mapping for IEC_60309_2_three_16', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.IEC_60309_2_THREE_16)).toEqual(
        'IEC 60309-2 Industrial Connector three phases 16 amperes (usually red) (IEC_60309_2_three_16)',
      );
    });

    it('should return the mapping for IEC_60309_2_three_32', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.IEC_60309_2_THREE_32)).toEqual(
        'IEC 60309-2 Industrial Connector three phases 32 amperes (usually red) (IEC_60309_2_three_32)',
      );
    });

    it('should return the mapping for IEC_60309_2_three_64', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.IEC_60309_2_THREE_64)).toEqual(
        'IEC 60309-2 Industrial Connector three phases 64 amperes (usually red) (IEC_60309_2_three_64)',
      );
    });

    it('should return the mapping for IEC_62196_T1', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.IEC_62196_T1)).toEqual(
        'IEC 62196 Type 1 "SAE J1772" (IEC_62196_T1)',
      );
    });

    it('should return the mapping for IEC_62196_T1_COMBO', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.IEC_62196_T1_COMBO)).toEqual(
        'Combo Type 1 based, DC CCS1 (IEC_62196_T1_COMBO)',
      );
    });

    it('should return the mapping for IEC_62196_T2', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.IEC_62196_T2)).toEqual(
        'IEC 62196 Type 2 "Mennekes" (IEC_62196_T2)',
      );
    });

    it('should return the mapping for IEC_62196_T2_COMBO', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.IEC_62196_T2_COMBO)).toEqual(
        'Combo Type 2 based, DC CCS2 (IEC_62196_T2_COMBO)',
      );
    });

    it('should return the mapping for IEC_62196_T3A', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.IEC_62196_T3A)).toEqual(
        'IEC 62196 Type 3A (IEC_62196_T3A)',
      );
    });

    it('should return the mapping for IEC_62196_T3C', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.IEC_62196_T3C)).toEqual(
        'IEC 62196 Type 3C "Scame" (IEC_62196_T3C)',
      );
    });

    it('should return the mapping for NEMA_5_20', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.NEMA_5_20)).toEqual(
        'NEMA 5-20, 3 pins (NEMA_5_20)',
      );
    });

    it('should return the mapping for NEMA_6_30', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.NEMA_6_30)).toEqual(
        'NEMA 6-30, 3 pins (NEMA_6_30)',
      );
    });

    it('should return the mapping for NEMA_6_50', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.NEMA_6_50)).toEqual(
        'NEMA 6-50, 3 pins (NEMA_6_50)',
      );
    });

    it('should return the mapping for NEMA_10_30', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.NEMA_10_30)).toEqual(
        'NEMA 10-30, 3 pins (NEMA_10_30)',
      );
    });

    it('should return the mapping for NEMA_10_50', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.NEMA_10_50)).toEqual(
        'NEMA 10-50, 3 pins (NEMA_10_50)',
      );
    });

    it('should return the mapping for NEMA_14_30', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.NEMA_14_30)).toEqual(
        'NEMA 14-30, 3 pins, rating of 30 A (NEMA_14_30)',
      );
    });

    it('should return the mapping for NEMA_14_50', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.NEMA_14_50)).toEqual(
        'NEMA 14-50, 3 pins, rating of 50 A (NEMA_14_50)',
      );
    });

    it('should return the mapping for PANTOGRAPH_BOTTOM_UP', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.PANTOGRAPH_BOTTOM_UP)).toEqual(
        'On-board Bottom-up-Pantograph typically for bus charging (PANTOGRAPH_BOTTOM_UP)',
      );
    });

    it('should return the mapping for PANTOGRAPH_TOP_DOWN', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.PANTOGRAPH_TOP_DOWN)).toEqual(
        'Off-board Top-down-Pantograph typically for bus charging (PANTOGRAPH_TOP_DOWN)',
      );
    });

    it('should return the mapping for TESLA_R', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.TESLA_R)).toEqual(
        'Tesla Connector "Roadster"-type (round, 4 pin) (TESLA_R)',
      );
    });

    it('should return the mapping for TESLA_S', () => {
      expect(MappingUtil.mapConnectorType(ConnectorType.TESLA_S)).toEqual(
        'Tesla Connector "Model-S"-type (oval, 5 pin). Mechanically compatible with SAE J3400 but uses CAN bus for communication instead of power line communication (TESLA_S)',
      );
    });

    it('should return "Unknown" for undefined connector type', () => {
      expect(MappingUtil.mapConnectorType(undefined as any)).toEqual('Unknown');
    });

    it('should return "Unknown" for invalid connector type', () => {
      expect(MappingUtil.mapConnectorType('INVALID_TYPE' as any)).toEqual('Unknown');
    });
  });

  describe('mapContact', () => {
    it('should return the contact information formatted when all properties are filled in', () => {
      const contact: Contact = {
        email: 'email@domain.com',
        phone: '+1234567890',
        facebook: 'https://facebook.com/example',
        twitter: 'https://twitter.com/example',
        website: 'https://example.com',
        properties: {},
      };

      expect(
        MappingUtil.mapContact({ contact, website: 'https://www.example.com', indent: 1 }),
      ).toEqual([
        '\t- **Contact**:',
        '\t\t- **Email**: email@domain.com',
        '\t\t- **Phone**: +1234567890',
        '\t\t- **Website**: https://example.com',
        '\t\t- **Facebook**: https://facebook.com/example',
        '\t\t- **Twitter**: https://twitter.com/example',
      ]);
    });

    it('should return the contact information formatted when none of the properties are filled in and we do not have a website', () => {
      const contact: Contact = {};

      expect(MappingUtil.mapContact({ contact, website: undefined })).toEqual([]);
    });

    it('should return the contact information formatted when none of the properties are filled in, but we have a website', () => {
      const contact: Contact = {};

      expect(MappingUtil.mapContact({ contact, website: 'https://www.example.com' })).toEqual([
        '- **Contact**:',
        '\t- **Website**: https://www.example.com',
      ]);
    });

    it('should return the contact is undefined', () => {
      expect(MappingUtil.mapContact({ contact: undefined, website: undefined })).toEqual([]);
    });

    it('should return contact info with website when contact.website is not provided but website parameter is', () => {
      const contact: Contact = {
        email: 'test@example.com',
        phone: '+1234567890',
      };

      expect(MappingUtil.mapContact({ contact, website: 'https://external.com' })).toEqual([
        '- **Contact**:',
        '\t- **Email**: test@example.com',
        '\t- **Phone**: +1234567890',
        '\t- **Website**: https://external.com',
      ]);
    });

    it('should prefer contact.website over website parameter when both are provided', () => {
      const contact: Contact = {
        email: 'test@example.com',
        website: 'https://contact-website.com',
      };

      expect(MappingUtil.mapContact({ contact, website: 'https://external.com' })).toEqual([
        '- **Contact**:',
        '\t- **Email**: test@example.com',
        '\t- **Website**: https://contact-website.com',
      ]);
    });

    it('should handle partial contact information with only email', () => {
      const contact: Contact = {
        email: 'only-email@example.com',
      };

      expect(MappingUtil.mapContact({ contact })).toEqual([
        '- **Contact**:',
        '\t- **Email**: only-email@example.com',
      ]);
    });

    it('should handle partial contact information with only phone', () => {
      const contact: Contact = {
        phone: '+9876543210',
      };

      expect(MappingUtil.mapContact({ contact })).toEqual([
        '- **Contact**:',
        '\t- **Phone**: +9876543210',
      ]);
    });

    it('should handle partial contact information with only social media', () => {
      const contact: Contact = {
        facebook: 'https://facebook.com/test',
        twitter: 'https://twitter.com/test',
      };

      expect(MappingUtil.mapContact({ contact })).toEqual([
        '- **Contact**:',
        '\t- **Facebook**: https://facebook.com/test',
        '\t- **Twitter**: https://twitter.com/test',
      ]);
    });

    it('should apply correct indentation when indent is specified', () => {
      const contact: Contact = {
        email: 'test@example.com',
      };

      expect(MappingUtil.mapContact({ contact, indent: 2 })).toEqual([
        '\t\t- **Contact**:',
        '\t\t\t- **Email**: test@example.com',
      ]);
    });

    it('should handle empty string values gracefully', () => {
      const contact: Contact = {
        email: '',
        phone: '+1234567890',
        website: '',
      };

      expect(MappingUtil.mapContact({ contact })).toEqual([
        '- **Contact**:',
        '\t- **Phone**: +1234567890',
      ]);
    });

    it('should return empty array when contact is null and no website', () => {
      expect(MappingUtil.mapContact({ contact: null as any, website: undefined })).toEqual([]);
    });

    it('should return website when contact is null but website is provided', () => {
      expect(
        MappingUtil.mapContact({ contact: null as any, website: 'https://example.com' }),
      ).toEqual(['- **Contact**:', '\t- **Website**: https://example.com']);
    });
  });

  describe('mapAddress', () => {
    it('should return formatted address with all components', () => {
      const address: Address = {
        continent: 'Europe',
        country: 'Netherlands',
        county: 'North Holland',
        state_province: 'North Holland',
        city: 'Amsterdam',
        street: 'Damstraat 1',
        number: '1',
        postal_code: '1012 AB',
      };

      expect(MappingUtil.mapAddress({ address, indent: 1 })).toEqual([
        '\t- **Address**:',
        '\t\t- **Continent**: Europe',
        '\t\t- **Country**: Netherlands',
        '\t\t- **County**: North Holland',
        '\t\t- **State**: North Holland',
        '\t\t- **City**: Amsterdam',
        '\t\t- **Street**: Damstraat 1',
        '\t\t- **Number of street**: 1',
        '\t\t- **Postal code**: 1012 AB',
      ]);
    });

    it('should return formatted address without any components', () => {
      const address: Address = {};

      expect(MappingUtil.mapAddress({ address })).toEqual([]);
    });

    it('should return formatted address is undefined', () => {
      expect(MappingUtil.mapAddress({ address: undefined })).toEqual([]);
    });

    it('should return formatted address with partial components', () => {
      const address: Address = {
        country: 'Germany',
        city: 'Berlin',
        postal_code: '10115',
      };

      expect(MappingUtil.mapAddress({ address })).toEqual([
        '- **Address**:',
        '\t- **Country**: Germany',
        '\t- **City**: Berlin',
        '\t- **Postal code**: 10115',
      ]);
    });

    it('should return formatted address with only continent', () => {
      const address: Address = {
        continent: 'Asia',
      };

      expect(MappingUtil.mapAddress({ address })).toEqual([
        '- **Address**:',
        '\t- **Continent**: Asia',
      ]);
    });

    it('should return formatted address with only street information', () => {
      const address: Address = {
        street: 'Main Street',
        number: '123',
      };

      expect(MappingUtil.mapAddress({ address })).toEqual([
        '- **Address**:',
        '\t- **Street**: Main Street',
        '\t- **Number of street**: 123',
      ]);
    });

    it('should apply correct indentation when indent is specified', () => {
      const address: Address = {
        city: 'Paris',
        country: 'France',
      };

      expect(MappingUtil.mapAddress({ address, indent: 2 })).toEqual([
        '\t\t- **Address**:',
        '\t\t\t- **Country**: France',
        '\t\t\t- **City**: Paris',
      ]);
    });

    it('should handle empty string values gracefully', () => {
      const address: Address = {
        continent: '',
        country: 'Spain',
        city: '',
        street: 'Gran Via',
        postal_code: '',
      };

      expect(MappingUtil.mapAddress({ address })).toEqual([
        '- **Address**:',
        '\t- **Country**: Spain',
        '\t- **Street**: Gran Via',
      ]);
    });

    it('should return empty array when address is null', () => {
      expect(MappingUtil.mapAddress({ address: null as any })).toEqual([]);
    });

    it('should handle address with only county and state_province', () => {
      const address: Address = {
        county: 'Orange County',
        state_province: 'California',
      };

      expect(MappingUtil.mapAddress({ address })).toEqual([
        '- **Address**:',
        '\t- **County**: Orange County',
        '\t- **State**: California',
      ]);
    });

    it('should use default indent of 0 when not specified', () => {
      const address: Address = {
        city: 'Tokyo',
      };

      expect(MappingUtil.mapAddress({ address })).toEqual([
        '- **Address**:',
        '\t- **City**: Tokyo',
      ]);
    });
  });

  describe('mapEnergyMix', () => {
    it('should return formatted energy mix with all components', () => {
      const energyMix: OCPIEnergyMix = {
        energy_product_name: 'Green Power',
        energy_sources: [
          { source: OCPIEnergySourceCategory.SOLAR, percentage: 50 },
          { source: OCPIEnergySourceCategory.WIND, percentage: 30 },
          { source: OCPIEnergySourceCategory.WATER, percentage: 20 },
        ],
        is_green_energy: true,
      };

      expect(MappingUtil.mapEnergyMix({ energyMix, indent: 1 })).toEqual([
        '\t- **Energy Mix**:',
        '\t\t- **Name**: Green Power',
        '\t\t- **Energy Sources**:',
        '\t\t\t- 50% SOLAR',
        '\t\t\t- 30% WIND',
        '\t\t\t- 20% WATER',
        '\t\t- **Is Green Energy**: Yes',
      ]);
    });

    it('should return empty array when energy mix is undefined', () => {
      expect(MappingUtil.mapEnergyMix({ energyMix: undefined })).toEqual([]);
    });

    it('should return empty array when energy mix is null', () => {
      expect(MappingUtil.mapEnergyMix({ energyMix: null as any })).toEqual([]);
    });

    it('should handle energy mix with only product name', () => {
      const energyMix: OCPIEnergyMix = {
        energy_product_name: 'Standard Mix',
      };

      expect(MappingUtil.mapEnergyMix({ energyMix })).toEqual([
        '- **Energy Mix**:',
        '\t- **Name**: Standard Mix',
      ]);
    });

    it('should handle energy mix with only energy sources', () => {
      const energyMix: OCPIEnergyMix = {
        energy_sources: [
          { source: OCPIEnergySourceCategory.COAL, percentage: 60 },
          { source: OCPIEnergySourceCategory.GAS, percentage: 40 },
        ],
      };

      expect(MappingUtil.mapEnergyMix({ energyMix })).toEqual([
        '- **Energy Mix**:',
        '\t- **Energy Sources**:',
        '\t\t- 60% COAL',
        '\t\t- 40% GAS',
      ]);
    });

    it('should handle energy mix with only is_green_energy flag', () => {
      const energyMix: OCPIEnergyMix = {
        is_green_energy: false,
      };

      expect(MappingUtil.mapEnergyMix({ energyMix })).toEqual([
        '- **Energy Mix**:',
        '\t- **Is Green Energy**: No',
      ]);
    });

    it('should handle energy mix with is_green_energy set to true', () => {
      const energyMix: OCPIEnergyMix = {
        energy_product_name: 'Renewable Energy',
        is_green_energy: true,
      };

      expect(MappingUtil.mapEnergyMix({ energyMix })).toEqual([
        '- **Energy Mix**:',
        '\t- **Name**: Renewable Energy',
        '\t- **Is Green Energy**: Yes',
      ]);
    });

    it('should handle energy mix with empty energy sources array', () => {
      const energyMix: OCPIEnergyMix = {
        energy_product_name: 'Empty Sources',
        energy_sources: [],
        is_green_energy: false,
      };

      expect(MappingUtil.mapEnergyMix({ energyMix })).toEqual([
        '- **Energy Mix**:',
        '\t- **Name**: Empty Sources',
        '\t- **Is Green Energy**: No',
      ]);
    });

    it('should apply correct indentation when indent is specified', () => {
      const energyMix: OCPIEnergyMix = {
        energy_product_name: 'Test Mix',
        is_green_energy: true,
      };

      expect(MappingUtil.mapEnergyMix({ energyMix, indent: 2 })).toEqual([
        '\t\t- **Energy Mix**:',
        '\t\t\t- **Name**: Test Mix',
        '\t\t\t- **Is Green Energy**: Yes',
      ]);
    });

    it('should use default indent of 0 when not specified', () => {
      const energyMix: OCPIEnergyMix = {
        energy_product_name: 'Default Indent',
      };

      expect(MappingUtil.mapEnergyMix({ energyMix })).toEqual([
        '- **Energy Mix**:',
        '\t- **Name**: Default Indent',
      ]);
    });

    it('should handle energy mix with single energy source', () => {
      const energyMix: OCPIEnergyMix = {
        energy_sources: [{ source: OCPIEnergySourceCategory.NUCLEAR, percentage: 100 }],
      };

      expect(MappingUtil.mapEnergyMix({ energyMix })).toEqual([
        '- **Energy Mix**:',
        '\t- **Energy Sources**:',
        '\t\t- 100% NUCLEAR',
      ]);
    });

    it('should handle empty energy mix object', () => {
      const energyMix: OCPIEnergyMix = {};

      expect(MappingUtil.mapEnergyMix({ energyMix })).toEqual([]);
    });

    it('should handle energy mix with is_green_energy explicitly set to null', () => {
      const energyMix: OCPIEnergyMix = {
        energy_product_name: 'Null Green',
        is_green_energy: null,
      };

      expect(MappingUtil.mapEnergyMix({ energyMix })).toEqual([
        '- **Energy Mix**:',
        '\t- **Name**: Null Green',
      ]);
    });

    it('should handle energy mix with undefined is_green_energy', () => {
      const energyMix: OCPIEnergyMix = {
        energy_product_name: 'Undefined Green',
        is_green_energy: undefined,
      };

      expect(MappingUtil.mapEnergyMix({ energyMix })).toEqual([
        '- **Energy Mix**:',
        '\t- **Name**: Undefined Green',
      ]);
    });

    it('should handle energy mix with null energy sources array', () => {
      const energyMix: OCPIEnergyMix = {
        energy_product_name: 'Null Sources',
        energy_sources: null,
        is_green_energy: true,
      };

      expect(MappingUtil.mapEnergyMix({ energyMix })).toEqual([
        '- **Energy Mix**:',
        '\t- **Name**: Null Sources',
        '\t- **Is Green Energy**: Yes',
      ]);
    });

    it('should handle energy mix with undefined energy sources array', () => {
      const energyMix: OCPIEnergyMix = {
        energy_product_name: 'Undefined Sources',
        energy_sources: undefined,
        is_green_energy: false,
      };

      expect(MappingUtil.mapEnergyMix({ energyMix })).toEqual([
        '- **Energy Mix**:',
        '\t- **Name**: Undefined Sources',
        '\t- **Is Green Energy**: No',
      ]);
    });

    it('should handle energy mix with energy sources having null/undefined properties', () => {
      const energyMix: OCPIEnergyMix = {
        energy_sources: [
          { source: null as any, percentage: 50 },
          { source: OCPIEnergySourceCategory.SOLAR, percentage: null as any },
          { source: undefined as any, percentage: undefined as any },
        ],
      };

      expect(MappingUtil.mapEnergyMix({ energyMix })).toEqual([
        '- **Energy Mix**:',
        '\t- **Energy Sources**:',
        '\t\t- 50% null',
        '\t\t- null% SOLAR',
        '\t\t- undefined% undefined',
      ]);
    });

    it('should handle energy mix with zero percentage energy sources', () => {
      const energyMix: OCPIEnergyMix = {
        energy_sources: [
          { source: OCPIEnergySourceCategory.SOLAR, percentage: 0 },
          { source: OCPIEnergySourceCategory.WIND, percentage: 100 },
        ],
      };

      expect(MappingUtil.mapEnergyMix({ energyMix })).toEqual([
        '- **Energy Mix**:',
        '\t- **Energy Sources**:',
        '\t\t- 0% SOLAR',
        '\t\t- 100% WIND',
      ]);
    });

    it('should handle energy mix with negative percentage energy sources', () => {
      const energyMix: OCPIEnergyMix = {
        energy_sources: [
          { source: OCPIEnergySourceCategory.COAL, percentage: -10 },
          { source: OCPIEnergySourceCategory.GAS, percentage: 110 },
        ],
      };

      expect(MappingUtil.mapEnergyMix({ energyMix })).toEqual([
        '- **Energy Mix**:',
        '\t- **Energy Sources**:',
        '\t\t- -10% COAL',
        '\t\t- 110% GAS',
      ]);
    });

    it('should handle energy mix with empty string energy product name', () => {
      const energyMix: OCPIEnergyMix = {
        energy_product_name: '',
        is_green_energy: true,
      };

      expect(MappingUtil.mapEnergyMix({ energyMix })).toEqual([
        '- **Energy Mix**:',
        '\t- **Is Green Energy**: Yes',
      ]);
    });

    it('should handle energy mix with null energy product name', () => {
      const energyMix: OCPIEnergyMix = {
        energy_product_name: null as any,
        is_green_energy: false,
      };

      expect(MappingUtil.mapEnergyMix({ energyMix })).toEqual([
        '- **Energy Mix**:',
        '\t- **Is Green Energy**: No',
      ]);
    });

    it('should handle energy mix with undefined energy product name', () => {
      const energyMix: OCPIEnergyMix = {
        energy_product_name: undefined,
        is_green_energy: true,
      };

      expect(MappingUtil.mapEnergyMix({ energyMix })).toEqual([
        '- **Energy Mix**:',
        '\t- **Is Green Energy**: Yes',
      ]);
    });

    it('should handle energy mix with all energy source categories', () => {
      const energyMix: OCPIEnergyMix = {
        energy_sources: [
          { source: OCPIEnergySourceCategory.NUCLEAR, percentage: 20 },
          { source: OCPIEnergySourceCategory.GENERAL_FOSSIL, percentage: 15 },
          { source: OCPIEnergySourceCategory.GENERAL_GREEN, percentage: 25 },
          { source: OCPIEnergySourceCategory.GAS, percentage: 40 },
        ],
      };

      expect(MappingUtil.mapEnergyMix({ energyMix })).toEqual([
        '- **Energy Mix**:',
        '\t- **Energy Sources**:',
        '\t\t- 20% NUCLEAR',
        '\t\t- 15% GENERAL_FOSSIL',
        '\t\t- 25% GENERAL_GREEN',
        '\t\t- 40% GAS',
      ]);
    });

    it('should handle energy mix with decimal percentage values', () => {
      const energyMix: OCPIEnergyMix = {
        energy_sources: [
          { source: OCPIEnergySourceCategory.SOLAR, percentage: 33.3 },
          { source: OCPIEnergySourceCategory.WIND, percentage: 66.7 },
        ],
      };

      expect(MappingUtil.mapEnergyMix({ energyMix })).toEqual([
        '- **Energy Mix**:',
        '\t- **Energy Sources**:',
        '\t\t- 33.3% SOLAR',
        '\t\t- 66.7% WIND',
      ]);
    });

    it('should handle energy mix with very high indent level', () => {
      const energyMix: OCPIEnergyMix = {
        energy_product_name: 'High Indent Mix',
        is_green_energy: true,
      };

      expect(MappingUtil.mapEnergyMix({ energyMix, indent: 5 })).toEqual([
        '\t\t\t\t\t- **Energy Mix**:',
        '\t\t\t\t\t\t- **Name**: High Indent Mix',
        '\t\t\t\t\t\t- **Is Green Energy**: Yes',
      ]);
    });

    it('should handle energy mix with complete data and zero indent', () => {
      const energyMix: OCPIEnergyMix = {
        energy_product_name: 'Complete Mix',
        energy_sources: [
          { source: OCPIEnergySourceCategory.SOLAR, percentage: 50 },
          { source: OCPIEnergySourceCategory.WIND, percentage: 50 },
        ],
        is_green_energy: true,
      };

      expect(MappingUtil.mapEnergyMix({ energyMix, indent: 0 })).toEqual([
        '- **Energy Mix**:',
        '\t- **Name**: Complete Mix',
        '\t- **Energy Sources**:',
        '\t\t- 50% SOLAR',
        '\t\t- 50% WIND',
        '\t- **Is Green Energy**: Yes',
      ]);
    });
  });

  describe('mapImages', () => {
    it('should return formatted images with all components', () => {
      const images = [
        { type: 'photo', url: 'https://example.com/image1.jpg', width: 800, height: 600 },
        { type: 'logo', url: 'https://example.com/logo.png', width: 200, height: 100 },
      ];

      expect(MappingUtil.mapImages({ images, indent: 1 })).toEqual([
        '\t- **Images**:',
        '\t\t- [photo](https://example.com/image1.jpg) (800x600)',
        '\t\t- [logo](https://example.com/logo.png) (200x100)',
      ]);
    });

    it('should return empty array when images array is empty', () => {
      expect(MappingUtil.mapImages({ images: [] })).toEqual([]);
    });

    it('should return empty array when images is null', () => {
      expect(MappingUtil.mapImages({ images: null as any })).toEqual([]);
    });

    it('should return empty array when images is undefined', () => {
      expect(MappingUtil.mapImages({ images: undefined as any })).toEqual([]);
    });

    it('should handle single image', () => {
      const images = [
        { type: 'thumbnail', url: 'https://example.com/thumb.jpg', width: 150, height: 150 },
      ];

      expect(MappingUtil.mapImages({ images })).toEqual([
        '- **Images**:',
        '\t- [thumbnail](https://example.com/thumb.jpg) (150x150)',
      ]);
    });

    it('should apply correct indentation when indent is specified', () => {
      const images = [
        { type: 'banner', url: 'https://example.com/banner.jpg', width: 1200, height: 300 },
      ];

      expect(MappingUtil.mapImages({ images, indent: 2 })).toEqual([
        '\t\t- **Images**:',
        '\t\t\t- [banner](https://example.com/banner.jpg) (1200x300)',
      ]);
    });

    it('should use default indent of 0 when not specified', () => {
      const images = [
        { type: 'gallery', url: 'https://example.com/gallery.jpg', width: 1024, height: 768 },
      ];

      expect(MappingUtil.mapImages({ images })).toEqual([
        '- **Images**:',
        '\t- [gallery](https://example.com/gallery.jpg) (1024x768)',
      ]);
    });

    it('should handle images with missing properties', () => {
      const images = [
        { type: undefined, url: 'https://example.com/image.jpg', width: 500, height: 400 },
        { type: 'photo', url: undefined, width: 300, height: 200 },
        { type: 'logo', url: 'https://example.com/logo.png', width: undefined, height: 100 },
        { type: 'banner', url: 'https://example.com/banner.jpg', width: 800, height: undefined },
      ];

      expect(MappingUtil.mapImages({ images })).toEqual([
        '- **Images**:',
        '\t- [undefined](https://example.com/image.jpg) (500x400)',
        '\t- [photo](undefined) (300x200)',
        '\t- [logo](https://example.com/logo.png) (undefinedx100)',
        '\t- [banner](https://example.com/banner.jpg) (800xundefined)',
      ]);
    });

    it('should handle multiple images with different types', () => {
      const images = [
        { type: 'main', url: 'https://example.com/main.jpg', width: 1920, height: 1080 },
        { type: 'thumbnail', url: 'https://example.com/thumb.jpg', width: 100, height: 100 },
        { type: 'gallery', url: 'https://example.com/gallery1.jpg', width: 800, height: 600 },
        { type: 'gallery', url: 'https://example.com/gallery2.jpg', width: 800, height: 600 },
      ];

      expect(MappingUtil.mapImages({ images })).toEqual([
        '- **Images**:',
        '\t- [main](https://example.com/main.jpg) (1920x1080)',
        '\t- [thumbnail](https://example.com/thumb.jpg) (100x100)',
        '\t- [gallery](https://example.com/gallery1.jpg) (800x600)',
        '\t- [gallery](https://example.com/gallery2.jpg) (800x600)',
      ]);
    });

    it('should handle images with zero dimensions', () => {
      const images = [
        { type: 'vector', url: 'https://example.com/vector.svg', width: 0, height: 0 },
      ];

      expect(MappingUtil.mapImages({ images })).toEqual([
        '- **Images**:',
        '\t- [vector](https://example.com/vector.svg) (0x0)',
      ]);
    });

    it('should handle images with empty string values', () => {
      const images = [{ type: '', url: '', width: 200, height: 150 }];

      expect(MappingUtil.mapImages({ images })).toEqual(['- **Images**:', '\t- []() (200x150)']);
    });
  });

  describe('mapWeekday', () => {
    it('should return empty string for weekday 0', () => {
      expect(MappingUtil.mapWeekday(0)).toEqual('');
    });

    it('should return Monday for weekday 1', () => {
      expect(MappingUtil.mapWeekday(1)).toEqual('Monday');
    });

    it('should return Tuesday for weekday 2', () => {
      expect(MappingUtil.mapWeekday(2)).toEqual('Tuesday');
    });

    it('should return Wednesday for weekday 3', () => {
      expect(MappingUtil.mapWeekday(3)).toEqual('Wednesday');
    });

    it('should return Thursday for weekday 4', () => {
      expect(MappingUtil.mapWeekday(4)).toEqual('Thursday');
    });

    it('should return Friday for weekday 5', () => {
      expect(MappingUtil.mapWeekday(5)).toEqual('Friday');
    });

    it('should return Saturday for weekday 6', () => {
      expect(MappingUtil.mapWeekday(6)).toEqual('Saturday');
    });

    it('should return Sunday for weekday 7', () => {
      expect(MappingUtil.mapWeekday(7)).toEqual('Sunday');
    });

    it('should return empty string for negative weekday', () => {
      expect(MappingUtil.mapWeekday(-1)).toEqual('');
    });

    it('should return empty string for weekday greater than 7', () => {
      expect(MappingUtil.mapWeekday(8)).toEqual('');
    });

    it('should return empty string for undefined weekday', () => {
      expect(MappingUtil.mapWeekday(undefined)).toEqual('');
    });

    it('should return empty string for null weekday', () => {
      expect(MappingUtil.mapWeekday(null as any)).toEqual('');
    });

    it('should return empty string for very large weekday number', () => {
      expect(MappingUtil.mapWeekday(999)).toEqual('');
    });

    it('should return empty string for very negative weekday number', () => {
      expect(MappingUtil.mapWeekday(-999)).toEqual('');
    });
  });

  describe('mapOpeningTimes', () => {
    it('should return formatted opening times with all components', () => {
      const openingTimes = {
        twentyfourseven: true,
        regular_hours: [
          { weekday: 1, period_begin: '08:00', period_end: '18:00' },
          { weekday: 2, period_begin: '09:00', period_end: '17:00' },
        ],
        exceptional_openings: [
          { period_begin: '2024-07-04T10:00', period_end: '2024-07-04T12:00' },
        ],
        exceptional_closings: [
          { period_begin: '2024-12-25T00:00', period_end: '2024-12-25T23:59' },
        ],
      };

      expect(MappingUtil.mapOpeningTimes({ openingTimes, indent: 1 })).toEqual([
        '\t- **Opening Times**:',
        '\t\t- **24/7**: Yes',
        '\t\t- **Regular hours**:',
        '\t\t\t- **Monday**: 08:00 - 18:00',
        '\t\t\t- **Tuesday**: 09:00 - 17:00',
        '\t\t- **Exceptional openings**:',
        '\t\t\t- 2024-07-04T10:00 - 2024-07-04T12:00',
        '\t\t- **Exceptional closings**:',
        '\t\t\t- 2024-12-25T00:00 - 2024-12-25T23:59',
      ]);
    });

    it('should return empty array when openingTimes is undefined', () => {
      expect(MappingUtil.mapOpeningTimes({ openingTimes: undefined })).toEqual([]);
    });

    it('should return empty array when openingTimes is null', () => {
      expect(MappingUtil.mapOpeningTimes({ openingTimes: null as any })).toEqual([]);
    });

    it('should handle openingTimes with only twentyfourseven', () => {
      const openingTimes = { twentyfourseven: false };
      expect(MappingUtil.mapOpeningTimes({ openingTimes })).toEqual([
        '- **Opening Times**:',
        '\t- **24/7**: No',
      ]);
    });

    it('should handle openingTimes with only regular_hours', () => {
      const openingTimes = {
        regular_hours: [{ weekday: 3, period_begin: '10:00', period_end: '16:00' }],
      };
      expect(MappingUtil.mapOpeningTimes({ openingTimes })).toEqual([
        '- **Opening Times**:',
        '\t- **24/7**: No',
        '\t- **Regular hours**:',
        '\t\t- **Wednesday**: 10:00 - 16:00',
      ]);
    });

    it('should handle openingTimes with only exceptional_openings', () => {
      const openingTimes = {
        exceptional_openings: [
          { period_begin: '2024-01-01T08:00', period_end: '2024-01-01T10:00' },
        ],
      };
      expect(MappingUtil.mapOpeningTimes({ openingTimes })).toEqual([
        '- **Opening Times**:',
        '\t- **24/7**: No',
        '\t- **Exceptional openings**:',
        '\t\t- 2024-01-01T08:00 - 2024-01-01T10:00',
      ]);
    });

    it('should handle openingTimes with only exceptional_closings', () => {
      const openingTimes = {
        exceptional_closings: [
          { period_begin: '2024-05-01T00:00', period_end: '2024-05-01T23:59' },
        ],
      };
      expect(MappingUtil.mapOpeningTimes({ openingTimes })).toEqual([
        '- **Opening Times**:',
        '\t- **24/7**: No',
        '\t- **Exceptional closings**:',
        '\t\t- 2024-05-01T00:00 - 2024-05-01T23:59',
      ]);
    });

    it('should handle openingTimes with empty arrays for regular_hours, exceptional_openings, and exceptional_closings', () => {
      const openingTimes = {
        twentyfourseven: true,
        regular_hours: [],
        exceptional_openings: [],
        exceptional_closings: [],
      };
      expect(MappingUtil.mapOpeningTimes({ openingTimes })).toEqual([
        '- **Opening Times**:',
        '\t- **24/7**: Yes',
      ]);
    });

    it('should apply correct indentation when indent is specified', () => {
      const openingTimes = {
        twentyfourseven: false,
        regular_hours: [{ weekday: 5, period_begin: '07:00', period_end: '15:00' }],
      };
      expect(MappingUtil.mapOpeningTimes({ openingTimes, indent: 2 })).toEqual([
        '\t\t- **Opening Times**:',
        '\t\t\t- **24/7**: No',
        '\t\t\t- **Regular hours**:',
        '\t\t\t\t- **Friday**: 07:00 - 15:00',
      ]);
    });

    it('should use default indent of 0 when not specified', () => {
      const openingTimes = {
        twentyfourseven: true,
      };
      expect(MappingUtil.mapOpeningTimes({ openingTimes })).toEqual([
        '- **Opening Times**:',
        '\t- **24/7**: Yes',
      ]);
    });

    it('should handle regular_hours with missing period_begin or period_end', () => {
      const openingTimes = {
        regular_hours: [
          { weekday: 4, period_begin: undefined, period_end: '18:00' },
          { weekday: 6, period_begin: '09:00', period_end: undefined },
        ],
      };
      expect(MappingUtil.mapOpeningTimes({ openingTimes })).toEqual([
        '- **Opening Times**:',
        '\t- **24/7**: No',
        '\t- **Regular hours**:',
        '\t\t- **Thursday**:  - 18:00',
        '\t\t- **Saturday**: 09:00 - ',
      ]);
    });

    it('should handle exceptional_openings and exceptional_closings with missing period_begin or period_end', () => {
      const openingTimes = {
        exceptional_openings: [{ period_begin: undefined, period_end: '12:00' }],
        exceptional_closings: [{ period_begin: '00:00', period_end: undefined }],
      };
      expect(MappingUtil.mapOpeningTimes({ openingTimes })).toEqual([
        '- **Opening Times**:',
        '\t- **24/7**: No',
        '\t- **Exceptional openings**:',
        '\t\t-  - 12:00',
        '\t- **Exceptional closings**:',
        '\t\t- 00:00 - ',
      ]);
    });

    it('should handle regular_hours with weekday out of range', () => {
      const openingTimes = {
        regular_hours: [
          { weekday: 0, period_begin: '08:00', period_end: '18:00' },
          { weekday: 8, period_begin: '09:00', period_end: '17:00' },
        ],
      };
      expect(MappingUtil.mapOpeningTimes({ openingTimes })).toEqual([
        '- **Opening Times**:',
        '\t- **24/7**: No',
        '\t- **Regular hours**:',
        '\t\t- ****: 08:00 - 18:00',
        '\t\t- ****: 09:00 - 17:00',
      ]);
    });

    it('should handle empty openingTimes object', () => {
      const openingTimes = {};
      expect(MappingUtil.mapOpeningTimes({ openingTimes })).toEqual([
        '- **Opening Times**:',
        '\t- **24/7**: No',
      ]);
    });

    it('should handle exceptional_closings with null period_begin', () => {
      const openingTimes = {
        exceptional_closings: [{ period_begin: null, period_end: '23:59' }],
      };
      expect(MappingUtil.mapOpeningTimes({ openingTimes })).toEqual([
        '- **Opening Times**:',
        '\t- **24/7**: No',
        '\t- **Exceptional closings**:',
        '\t\t-  - 23:59',
      ]);
    });

    it('should handle openingTimes with all arrays empty and twentyfourseven false', () => {
      const openingTimes = {
        twentyfourseven: false,
        regular_hours: [],
        exceptional_openings: [],
        exceptional_closings: [],
      };
      expect(MappingUtil.mapOpeningTimes({ openingTimes })).toEqual([
        '- **Opening Times**:',
        '\t- **24/7**: No',
      ]);
    });

    it('should handle openingTimes with undefined regular_hours, exceptional_openings, and exceptional_closings', () => {
      const openingTimes = {
        twentyfourseven: true,
        regular_hours: undefined,
        exceptional_openings: undefined,
        exceptional_closings: undefined,
      };
      expect(MappingUtil.mapOpeningTimes({ openingTimes })).toEqual([
        '- **Opening Times**:',
        '\t- **24/7**: Yes',
      ]);
    });

    it('should handle openingTimes with null regular_hours, exceptional_openings, and exceptional_closings', () => {
      const openingTimes = {
        twentyfourseven: false,
        regular_hours: null,
        exceptional_openings: null,
        exceptional_closings: null,
      };
      expect(MappingUtil.mapOpeningTimes({ openingTimes })).toEqual([
        '- **Opening Times**:',
        '\t- **24/7**: No',
      ]);
    });

    it('should handle openingTimes with multiple exceptional_closings', () => {
      const openingTimes = {
        exceptional_closings: [
          { period_begin: '2024-01-01T00:00', period_end: '2024-01-01T23:59' },
          { period_begin: '2024-12-31T00:00', period_end: '2024-12-31T23:59' },
        ],
      };
      expect(MappingUtil.mapOpeningTimes({ openingTimes })).toEqual([
        '- **Opening Times**:',
        '\t- **24/7**: No',
        '\t- **Exceptional closings**:',
        '\t\t- 2024-01-01T00:00 - 2024-01-01T23:59',
        '\t\t- 2024-12-31T00:00 - 2024-12-31T23:59',
      ]);
    });

    it('should handle openingTimes with null period_end in exceptional_openings', () => {
      const openingTimes = {
        exceptional_openings: [{ period_begin: '2024-07-04T10:00', period_end: null }],
      };
      expect(MappingUtil.mapOpeningTimes({ openingTimes })).toEqual([
        '- **Opening Times**:',
        '\t- **24/7**: No',
        '\t- **Exceptional openings**:',
        '\t\t- 2024-07-04T10:00 - ',
      ]);
    });

    it('should handle openingTimes with all fields missing', () => {
      expect(MappingUtil.mapOpeningTimes({ openingTimes: {} })).toEqual([
        '- **Opening Times**:',
        '\t- **24/7**: No',
      ]);
    });

    it('should handle openingTimes with only regular_hours and missing weekday', () => {
      const openingTimes = {
        regular_hours: [{ period_begin: '08:00', period_end: '18:00' }],
      };
      expect(MappingUtil.mapOpeningTimes({ openingTimes })).toEqual([
        '- **Opening Times**:',
        '\t- **24/7**: No',
        '\t- **Regular hours**:',
        '\t\t- ****: 08:00 - 18:00',
      ]);
    });

    it('should handle openingTimes with empty regular_hours and exceptional arrays', () => {
      const openingTimes = {
        regular_hours: [],
        exceptional_openings: [],
        exceptional_closings: [],
      };
      expect(MappingUtil.mapOpeningTimes({ openingTimes })).toEqual([
        '- **Opening Times**:',
        '\t- **24/7**: No',
      ]);
    });

    it('should handle openingTimes with null regular_hours and exceptional arrays', () => {
      const openingTimes = {
        regular_hours: null,
        exceptional_openings: null,
        exceptional_closings: null,
      };
      expect(MappingUtil.mapOpeningTimes({ openingTimes })).toEqual([
        '- **Opening Times**:',
        '\t- **24/7**: No',
      ]);
    });

    it('should handle openingTimes with undefined regular_hours and exceptional arrays', () => {
      const openingTimes = {
        regular_hours: undefined,
        exceptional_openings: undefined,
        exceptional_closings: undefined,
      };
      expect(MappingUtil.mapOpeningTimes({ openingTimes })).toEqual([
        '- **Opening Times**:',
        '\t- **24/7**: No',
      ]);
    });

    it('should handle openingTimes with only exceptional_openings and missing period_begin', () => {
      const openingTimes = {
        exceptional_openings: [{ period_begin: undefined, period_end: '12:00' }],
      };
      expect(MappingUtil.mapOpeningTimes({ openingTimes })).toEqual([
        '- **Opening Times**:',
        '\t- **24/7**: No',
        '\t- **Exceptional openings**:',
        '\t\t-  - 12:00',
      ]);
    });
  });
});
