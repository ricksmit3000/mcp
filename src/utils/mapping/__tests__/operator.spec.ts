import { CountryCodeAlpha2, Operator } from '@chargetrip/types';
import { MappingOperatorUtil } from '../operator';
import { MappingUtil } from '../util';

jest.mock('../util', () => ({
  MappingUtil: {
    mapContact: jest.fn(() => []),
    mapEnergyMix: jest.fn(() => []),
  },
}));

describe('MappingOperatorUtil', () => {
  describe('mapOperatorList', () => {
    it('should format operator details with all fields present', () => {
      const operator: Operator = {
        id: 'op1',
        name: 'Test Operator',
        countries: [CountryCodeAlpha2.NL, CountryCodeAlpha2.DE],
        ranking_levels: {
          low: [CountryCodeAlpha2.AD, CountryCodeAlpha2.BA],
          medium: [CountryCodeAlpha2.CA],
          high: [CountryCodeAlpha2.DE],
        },
        excluded_countries: [CountryCodeAlpha2.FR],
      };
      const result = MappingOperatorUtil.mapOperatorList({ operator });
      expect(result).toEqual([
        '- **Test Operator** (with operator ID: op1) has the following details',
        '\t- **Name**: Test Operator',
        '\t- **Countries**: NL, DE',
        '\t- **Ranking Levels**:',
        '\t\t- **Low**: AD, BA',
        '\t\t- **Medium**: CA',
        '\t\t- **High**: DE',
        '\t- **Excluded Countries**: FR',
      ]);
    });

    it('should handle missing countries and ranking_levels', () => {
      const operator: Operator = {
        id: 'op2',
        name: 'No Details Operator',
      };
      const result = MappingOperatorUtil.mapOperatorList({ operator });
      expect(result).toEqual([
        '- **No Details Operator** (with operator ID: op2) has the following details',
        '\t- **Name**: No Details Operator',
        '\t- **Countries**: Not specified',
        '\t- **Ranking Levels**:',
        '\t\t- **Low**: None',
        '\t\t- **Medium**: None',
        '\t\t- **High**: None',
        '\t- **Excluded Countries**: None',
      ]);
    });

    it('should apply indentation correctly', () => {
      const operator: Operator = {
        id: 'op3',
        name: 'Indented Operator',
        countries: [CountryCodeAlpha2.US],
        ranking_levels: {
          low: [CountryCodeAlpha2.XK],
          medium: [CountryCodeAlpha2.YE],
          high: [CountryCodeAlpha2.ZA],
        },
        excluded_countries: [CountryCodeAlpha2.CA],
      };
      const result = MappingOperatorUtil.mapOperatorList({ operator, indent: 2 });
      expect(result).toEqual([
        '\t\t- **Indented Operator** (with operator ID: op3) has the following details',
        '\t\t\t- **Name**: Indented Operator',
        '\t\t\t- **Countries**: US',
        '\t\t\t- **Ranking Levels**:',
        '\t\t\t\t- **Low**: XK',
        '\t\t\t\t- **Medium**: YE',
        '\t\t\t\t- **High**: ZA',
        '\t\t\t- **Excluded Countries**: CA',
      ]);
    });
  });

  describe('mapOperator', () => {
    it('should format operator details with all fields present including logo and contact', () => {
      const operator: Operator = {
        id: 'op4',
        name: 'Full Operator',
        countries: [CountryCodeAlpha2.GB, CountryCodeAlpha2.IE],
        ranking_levels: {
          low: [CountryCodeAlpha2.LI],
          medium: [CountryCodeAlpha2.MA, CountryCodeAlpha2.MC],
          high: [CountryCodeAlpha2.HK],
        },
        excluded_countries: [CountryCodeAlpha2.ES],
        logo: {
          url: 'https://logo.url',
          thumbnail: 'https://logo.thumb',
        },
        contact: {
          email: 'contact@operator.com',
          phone: '+123456789',
        },
        website: 'https://operator.com',
      };
      // Mock MappingUtil.mapContact
      jest
        .spyOn(MappingUtil, 'mapContact')
        .mockReturnValue([
          '- **Contact Email**: contact@operator.com',
          '- **Contact Phone**: +123456789',
          '- **Website**: https://operator.com',
        ]);

      const result = MappingOperatorUtil.mapOperator({ operator });
      expect(result).toEqual([
        '**Full Operator** (with operator ID: op4) has the following details',
        '- **Name**: Full Operator',
        '- **Logo URL**: https://logo.url',
        '- **Thumbnail URL**: https://logo.thumb',
        '- **Countries**: GB, IE',
        '- **Ranking Levels**:',
        '\t- **Low**: LI',
        '\t- **Medium**: MA, MC',
        '\t- **High**: HK',
        '- **Excluded Countries**: ES',
        '- **Contact Email**: contact@operator.com',
        '- **Contact Phone**: +123456789',
        '- **Website**: https://operator.com',
      ]);
    });

    it('should handle missing logo, contact, and website fields', () => {
      const operator: Operator = {
        id: 'op5',
        name: 'Minimal Operator',
      };
      // Mock MappingUtil.mapContact
      jest.spyOn(MappingUtil, 'mapContact').mockReturnValue([]);

      const result = MappingOperatorUtil.mapOperator({ operator });
      expect(result).toEqual([
        '**Minimal Operator** (with operator ID: op5) has the following details',
        '- **Name**: Minimal Operator',
        '- **Countries**: Not specified',
        '- **Ranking Levels**:',
        '\t- **Low**: None',
        '\t- **Medium**: None',
        '\t- **High**: None',
        '- **Excluded Countries**: None',
      ]);
    });

    it('should apply indentation correctly', () => {
      const operator: Operator = {
        id: 'op6',
        name: 'Indented Operator',
        countries: [CountryCodeAlpha2.US],
        ranking_levels: {
          low: [CountryCodeAlpha2.RO],
          medium: [CountryCodeAlpha2.NL],
          high: [CountryCodeAlpha2.FR],
        },
        excluded_countries: [CountryCodeAlpha2.CA],
      };
      // Mock MappingUtil.mapContact
      jest.spyOn(MappingUtil, 'mapContact').mockReturnValue([]);

      const result = MappingOperatorUtil.mapOperator({ operator, indent: 2 });
      expect(result).toEqual([
        '\t\t**Indented Operator** (with operator ID: op6) has the following details',
        '\t\t- **Name**: Indented Operator',
        '\t\t- **Countries**: US',
        '\t\t- **Ranking Levels**:',
        '\t\t\t- **Low**: RO',
        '\t\t\t- **Medium**: NL',
        '\t\t\t- **High**: FR',
        '\t\t- **Excluded Countries**: CA',
      ]);
    });
  });
});
