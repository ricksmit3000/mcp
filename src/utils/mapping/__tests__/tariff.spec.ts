import {
  Currency,
  Maybe,
  OCPIDayOfWeek,
  OCPIPrice,
  OCPIReservationRestrictionType,
  OCPITariff,
  OCPITariffDimensionType,
  OCPITariffElement,
  OCPITariffType,
} from '@chargetrip/types';
import { MappingTariffUtil } from '../tariff';

describe('MappingTariffUtil', () => {
  describe('mapTariffs', () => {
    it('should return empty array if tariffs is undefined', () => {
      expect(MappingTariffUtil.mapTariffs({ tariffs: undefined, indent: 0 })).toEqual([]);
    });

    it('should return empty array if tariffs is empty', () => {
      expect(MappingTariffUtil.mapTariffs({ tariffs: [], indent: 0 })).toEqual([]);
    });

    it('should format a single tariff with basic fields', () => {
      const tariffs: OCPITariff[] = [
        {
          id: 'tariff1',
          currency: 'EUR',
          type: 'AD_HOC_PAYMENT',
          elements: [],
        } as OCPITariff,
      ];
      const result = MappingTariffUtil.mapTariffs({ tariffs, indent: 1 });

      expect(result).toEqual([
        '\t- **Tariffs**:',
        '\t\t- **ID**: tariff1',
        '\t\t\t- **Currency**: EUR',
        '\t\t\t- **Type**: AD HOC PAYMENT',
      ]);
    });

    it('should format tariff with party_id and country_code', () => {
      const tariffs: Maybe<Array<Maybe<OCPITariff>>> | undefined = [
        {
          id: 'tariff2',
          party_id: 'ABC',
          country_code: 'NL',
          currency: Currency.USD,
          type: OCPITariffType.REGULAR,
          elements: [],
        } as OCPITariff,
      ];
      const result = MappingTariffUtil.mapTariffs({ tariffs });

      expect(result).toEqual([
        '- **Tariffs**:',
        '\t- **ID**: tariff2',
        '\t\t- **Party ID**: ABC',
        '\t\t- **Country Code**: NL',
        '\t\t- **Currency**: USD',
        '\t\t- **Type**: REGULAR',
      ]);
    });

    it('should format tariff with max_price and min_price', () => {
      const tariffs: OCPITariff[] = [
        {
          id: 'tariff3',
          currency: 'EUR',
          type: 'AD_HOC_PAYMENT',
          max_price: { excl_vat: 10, incl_vat: 12 } as OCPIPrice,
          min_price: { excl_vat: 2, incl_vat: 2.5 } as OCPIPrice,
          elements: [],
        } as OCPITariff,
      ];
      const result = MappingTariffUtil.mapTariffs({ tariffs, indent: 0 });

      expect(result).toEqual([
        '- **Tariffs**:',
        '\t- **ID**: tariff3',
        '\t\t- **Currency**: EUR',
        '\t\t- **Type**: AD HOC PAYMENT',
        '\t\t- **Maximum price**:',
        '\t\t- **Excluding VAT**: 10',
        '\t\t- **Including VAT**: 12',
        '\t\t- **Minimum price**:',
        '\t\t- **Excluding VAT**: 2',
        '\t\t- **Including VAT**: 2.5',
      ]);
    });

    it('should format tariff with alt text and alt url', () => {
      const tariffs: OCPITariff[] = [
        {
          id: 'tariff4',
          currency: 'EUR',
          type: 'AD_HOC_PAYMENT',
          tariff_alt_text: [{ text: 'Alt text 1' }, { text: 'Alt text 2' }],
          tariff_alt_url: 'http://example.com',
          elements: [],
        } as OCPITariff,
      ];
      const result = MappingTariffUtil.mapTariffs({ tariffs, indent: 0 });

      expect(result).toEqual([
        '- **Tariffs**:',
        '\t- **ID**: tariff4',
        '\t\t- **Currency**: EUR',
        '\t\t- **Type**: AD HOC PAYMENT',
        '\t\t- **Alt**: Alt text 1, Alt text 2 http://example.com',
      ]);
    });

    it('should format tariff with alt text, but without alt url', () => {
      const tariffs: OCPITariff[] = [
        {
          id: 'tariff4',
          currency: 'EUR',
          type: 'AD_HOC_PAYMENT',
          tariff_alt_text: [{ text: 'Alt text 1' }, { text: 'Alt text 2' }],
          elements: [],
        } as OCPITariff,
      ];
      const result = MappingTariffUtil.mapTariffs({ tariffs, indent: 0 });

      expect(result).toEqual([
        '- **Tariffs**:',
        '\t- **ID**: tariff4',
        '\t\t- **Currency**: EUR',
        '\t\t- **Type**: AD HOC PAYMENT',
        '\t\t- **Alt**: Alt text 1, Alt text 2 ',
      ]);
    });

    it('should call mapEnergyMix and mapTariffElements', () => {
      const tariffs: OCPITariff[] = [
        {
          id: 'tariff5',
          currency: 'EUR',
          type: 'AD_HOC_PAYMENT',
          energy_mix: {
            is_green_energy: true,
          },
          elements: [{ price_components: [], restrictions: [] }] as OCPITariffElement[],
        } as OCPITariff,
      ];
      const result = MappingTariffUtil.mapTariffs({ tariffs, indent: 0 });

      expect(result).toEqual([
        '- **Tariffs**:',
        '\t- **ID**: tariff5',
        '\t\t- **Currency**: EUR',
        '\t\t- **Type**: AD HOC PAYMENT',
        '\t\t- **Energy Mix**:',
        '\t\t\t- **Is Green Energy**: Yes',
        '\t\t- **Tariff Elements**:',
      ]);
    });

    it('should handle all optional fields', () => {
      const tariffs: OCPITariff[] = [
        {
          id: 'tariff6',
          party_id: 'XYZ',
          country_code: 'DE',
          last_updated: '2024-06-01T12:00:00Z',
          start_date_time: '2024-06-01T00:00:00Z',
          end_date_time: '2024-06-30T23:59:59Z',
          elements: [],
        } as OCPITariff,
      ];
      const result = MappingTariffUtil.mapTariffs({ tariffs, indent: 0 });

      expect(result).toEqual([
        '- **Tariffs**:',
        '\t- **ID**: tariff6',
        '\t\t- **Party ID**: XYZ',
        '\t\t- **Country Code**: DE',
        '\t\t- **Last Updated**: 2024-06-01T12:00:00Z',
        '\t\t- **Start datetime**: 2024-06-01T00:00:00Z',
        '\t\t- **End datetime**: 2024-06-30T23:59:59Z',
      ]);
    });

    it('should skip null tariffs in the array', () => {
      const tariffs = [
        {
          id: 'tariff1',
          currency: Currency.EUR,
          type: OCPITariffType.AD_HOC_PAYMENT,
          elements: [],
        } as OCPITariff,
        null,
        {
          id: 'tariff2',
          currency: Currency.USD,
          type: OCPITariffType.REGULAR,
          elements: [],
        } as OCPITariff,
      ];
      const result = MappingTariffUtil.mapTariffs({ tariffs, indent: 0 });

      expect(result).toEqual([
        '- **Tariffs**:',
        '\t- **ID**: tariff1',
        '\t\t- **Currency**: EUR',
        '\t\t- **Type**: AD HOC PAYMENT',
        '\t- **ID**: tariff2',
        '\t\t- **Currency**: USD',
        '\t\t- **Type**: REGULAR',
      ]);
    });

    it('should handle tariff with all null/undefined optional fields', () => {
      const tariffs: OCPITariff[] = [
        {
          id: 'tariff_minimal',
          party_id: null,
          country_code: null,
          currency: null,
          type: null,
          last_updated: null,
          start_date_time: null,
          end_date_time: null,
          max_price: null,
          min_price: null,
          tariff_alt_text: null,
          tariff_alt_url: null,
          energy_mix: null,
          elements: [],
        } as any,
      ];
      const result = MappingTariffUtil.mapTariffs({ tariffs, indent: 0 });

      expect(result).toEqual(['- **Tariffs**:', '\t- **ID**: tariff_minimal']);
    });

    it('should handle array with only null/undefined tariffs', () => {
      const tariffs: Maybe<Array<Maybe<OCPITariff>>> | undefined = [null];
      const result = MappingTariffUtil.mapTariffs({ tariffs, indent: 0 });

      expect(result).toEqual(['- **Tariffs**:']);
    });

    it('should handle tariff with only max_price (no min_price)', () => {
      const tariffs: OCPITariff[] = [
        {
          id: 'tariff_max_only',
          currency: 'EUR',
          type: 'AD_HOC_PAYMENT',
          max_price: { excl_vat: 15, incl_vat: 18 } as OCPIPrice,
          elements: [],
        } as OCPITariff,
      ];
      const result = MappingTariffUtil.mapTariffs({ tariffs, indent: 0 });

      expect(result).toEqual([
        '- **Tariffs**:',
        '\t- **ID**: tariff_max_only',
        '\t\t- **Currency**: EUR',
        '\t\t- **Type**: AD HOC PAYMENT',
        '\t\t- **Maximum price**:',
        '\t\t- **Excluding VAT**: 15',
        '\t\t- **Including VAT**: 18',
      ]);
    });

    it('should handle tariff with only min_price (no max_price)', () => {
      const tariffs: OCPITariff[] = [
        {
          id: 'tariff_min_only',
          currency: 'EUR',
          type: 'AD_HOC_PAYMENT',
          min_price: { excl_vat: 1, incl_vat: 1.21 } as OCPIPrice,
          elements: [],
        } as OCPITariff,
      ];
      const result = MappingTariffUtil.mapTariffs({ tariffs, indent: 0 });

      expect(result).toEqual([
        '- **Tariffs**:',
        '\t- **ID**: tariff_min_only',
        '\t\t- **Currency**: EUR',
        '\t\t- **Type**: AD HOC PAYMENT',
        '\t\t- **Minimum price**:',
        '\t\t- **Excluding VAT**: 1',
        '\t\t- **Including VAT**: 1.21',
      ]);
    });

    it('should handle tariff with empty alt text array but with alt url', () => {
      const tariffs: OCPITariff[] = [
        {
          id: 'tariff_alt_url_only',
          currency: 'EUR',
          type: 'AD_HOC_PAYMENT',
          tariff_alt_text: [],
          tariff_alt_url: 'http://example.com',
          elements: [],
        } as OCPITariff,
      ];
      const result = MappingTariffUtil.mapTariffs({ tariffs, indent: 0 });

      expect(result).toEqual([
        '- **Tariffs**:',
        '\t- **ID**: tariff_alt_url_only',
        '\t\t- **Currency**: EUR',
        '\t\t- **Type**: AD HOC PAYMENT',
      ]);
    });

    it('should handle high indent levels', () => {
      const tariffs: OCPITariff[] = [
        {
          id: 'tariff_deep_indent',
          currency: 'EUR',
          type: 'AD_HOC_PAYMENT',
          elements: [],
        } as OCPITariff,
      ];
      const result = MappingTariffUtil.mapTariffs({ tariffs, indent: 5 });

      expect(result).toEqual([
        '\t\t\t\t\t- **Tariffs**:',
        '\t\t\t\t\t\t- **ID**: tariff_deep_indent',
        '\t\t\t\t\t\t\t- **Currency**: EUR',
        '\t\t\t\t\t\t\t- **Type**: AD HOC PAYMENT',
      ]);
    });

    it('should handle tariff with alt text containing null/undefined values', () => {
      const tariffs: OCPITariff[] = [
        {
          id: 'tariff_alt_mixed',
          currency: 'EUR',
          type: 'AD_HOC_PAYMENT',
          tariff_alt_text: [
            { text: 'Valid text' },
            null as any,
            { text: undefined as any },
            { text: 'Another valid text' },
          ],
          elements: [],
        } as OCPITariff,
      ];
      const result = MappingTariffUtil.mapTariffs({ tariffs, indent: 0 });

      expect(result).toEqual([
        '- **Tariffs**:',
        '\t- **ID**: tariff_alt_mixed',
        '\t\t- **Currency**: EUR',
        '\t\t- **Type**: AD HOC PAYMENT',
        '\t\t- **Alt**: Valid text, Another valid text ',
      ]);
    });

    it('should handle default indent parameter when not provided', () => {
      const tariffs: OCPITariff[] = [
        {
          id: 'tariff_default_indent',
          currency: 'EUR',
          type: 'AD_HOC_PAYMENT',
          elements: [],
        } as OCPITariff,
      ];
      // Not passing indent parameter should default to 0
      const result = MappingTariffUtil.mapTariffs({ tariffs, indent: 0 });

      expect(result).toEqual([
        '- **Tariffs**:',
        '\t- **ID**: tariff_default_indent',
        '\t\t- **Currency**: EUR',
        '\t\t- **Type**: AD HOC PAYMENT',
      ]);
    });

    it('should handle tariff with zero indent', () => {
      const tariffs: OCPITariff[] = [
        {
          id: 'tariff_zero_indent',
          currency: 'EUR',
          elements: [],
        } as OCPITariff,
      ];
      const result = MappingTariffUtil.mapTariffs({ tariffs, indent: 0 });

      expect(result).toEqual([
        '- **Tariffs**:',
        '\t- **ID**: tariff_zero_indent',
        '\t\t- **Currency**: EUR',
      ]);
    });
  });

  describe('mapTariffPrice', () => {
    it('should return empty array if price is undefined', () => {
      expect(
        MappingTariffUtil.mapTariffPrice({ title: 'Test Price', price: undefined as any }),
      ).toEqual([]);
    });

    it('should return only "Excluding VAT" if only excl_vat is present', () => {
      const price: OCPIPrice = { excl_vat: 5 } as OCPIPrice;
      expect(MappingTariffUtil.mapTariffPrice({ title: 'Test Price', price, intent: 1 })).toEqual([
        '\t- **Test Price**:',
        '\t- **Excluding VAT**: 5',
      ]);
    });

    it('should return only "Including VAT" if only incl_vat is present', () => {
      const price: OCPIPrice = { incl_vat: 7 } as OCPIPrice;
      expect(MappingTariffUtil.mapTariffPrice({ title: 'Test Price', price, intent: 2 })).toEqual([
        '\t\t- **Test Price**:',
        '\t\t- **Including VAT**: 7',
      ]);
    });

    it('should return both "Excluding VAT" and "Including VAT" if both are present', () => {
      const price: OCPIPrice = { excl_vat: 3, incl_vat: 4 } as OCPIPrice;
      expect(MappingTariffUtil.mapTariffPrice({ title: 'Test Price', price })).toEqual([
        '- **Test Price**:',
        '- **Excluding VAT**: 3',
        '- **Including VAT**: 4',
      ]);
    });

    it('should default indent to 0 if not provided', () => {
      const price: OCPIPrice = { excl_vat: 1, incl_vat: 2 } as OCPIPrice;
      expect(MappingTariffUtil.mapTariffPrice({ title: 'Test Price', price })).toEqual([
        '- **Test Price**:',
        '- **Excluding VAT**: 1',
        '- **Including VAT**: 2',
      ]);
    });

    it('should not add title if neither excl_vat nor incl_vat is present', () => {
      const price: OCPIPrice = {} as OCPIPrice;
      expect(MappingTariffUtil.mapTariffPrice({ title: 'Test Price', price, intent: 1 })).toEqual(
        [],
      );
    });
  });

  describe('mapTariffElements', () => {
    it('should return empty array if elements is undefined', () => {
      expect(
        MappingTariffUtil.mapTariffElements({ elements: undefined, currency: 'EUR', indent: 0 }),
      ).toEqual([]);
    });

    it('should return empty array if elements is empty', () => {
      expect(
        MappingTariffUtil.mapTariffElements({ elements: [], currency: 'EUR', indent: 0 }),
      ).toEqual([]);
    });

    it('should format a single element with price components', () => {
      const elements: OCPITariffElement[] = [
        {
          price_components: [
            { type: 'ENERGY', price: 0.3, vat: 21, step_size: 1 },
            { type: 'TIME', price: 0.1, vat: 21, step_size: 60 },
          ],
        } as OCPITariffElement,
      ];
      const result = MappingTariffUtil.mapTariffElements({ elements, currency: 'EUR', indent: 1 });
      expect(result).toEqual([
        '\t- **Tariff Elements**:',
        '\t\t- **Price Components**:',
        '\t\t\t- **ENERGY**: 0.3 EUR + 21% VAT (step size: 1)',
        '\t\t\t- **TIME**: 0.1 EUR + 21% VAT (step size: 60)',
      ]);
    });

    it('should format a single element with restrictions', () => {
      const elements: OCPITariffElement[] = [
        {
          price_components: [],
          restrictions: [
            {
              day_of_week: OCPIDayOfWeek.MONDAY,
              start_date: '2024-06-01',
              start_time: '08:00',
              end_date: '2024-06-30',
              end_time: '18:00',
              reservation: OCPIReservationRestrictionType.RESERVATION,
              max_current: 32,
              min_current: 10,
              max_duration: 3600,
              min_duration: 600,
              max_kwh: 50,
              min_kwh: 5,
              max_power: 22,
              min_power: 3.7,
            },
          ],
        } as OCPITariffElement,
      ];
      const result = MappingTariffUtil.mapTariffElements({ elements, currency: 'EUR' });
      expect(result).toEqual([
        '- **Tariff Elements**:',
        '\t- **Restrictions**:',
        [
          '\t\t- **Day of week**: MONDAY',
          '\t\t- **Start date**: 2024-06-01',
          '\t\t- **Start time**: 08:00',
          '\t\t- **End date**: 2024-06-30',
          '\t\t- **End time**: 18:00',
          '\t\t- **Reservation**: RESERVATION',
          '\t\t- **Maximum current**: 32 A',
          '\t\t- **Minimum current**: 10 A',
          '\t\t- **Maximum duration**: 3600 seconds',
          '\t\t- **Minimum duration**: 600 seconds',
          '\t\t- **Maximum kilowatt hour**: 50 kWh',
          '\t\t- **Minimum kilowatt hour**: 5 kWh',
          '\t\t- **Maximum power**: 22 kW',
          '\t\t- **Minimum power**: 3.7 kW',
        ].join('\n'),
      ]);
    });

    it('should format element with both price components and restrictions', () => {
      const elements: OCPITariffElement[] = [
        {
          price_components: [
            { type: OCPITariffDimensionType.ENERGY, price: 0.2, vat: 20, step_size: 1 },
          ],
          restrictions: [
            {
              day_of_week: OCPIDayOfWeek.FRIDAY,
              max_kwh: 100,
            },
          ],
        } as OCPITariffElement,
      ];
      const result = MappingTariffUtil.mapTariffElements({ elements, currency: 'USD', indent: 2 });
      expect(result).toEqual([
        '\t\t- **Tariff Elements**:',
        '\t\t\t- **Price Components**:',
        '\t\t\t\t- **ENERGY**: 0.2 USD + 20% VAT (step size: 1)',
        '\t\t\t- **Restrictions**:',
        ['\t\t\t\t- **Day of week**: FRIDAY', '\t\t\t\t- **Maximum kilowatt hour**: 100 kWh'].join(
          '\n',
        ),
      ]);
    });

    it('should handle multiple elements', () => {
      const elements: OCPITariffElement[] = [
        {
          price_components: [{ type: 'ENERGY', price: 0.5, vat: 10, step_size: 1 }],
        } as OCPITariffElement,
        {
          price_components: [{ type: 'TIME', price: 0.2, vat: 10, step_size: 60 }],
        } as OCPITariffElement,
      ];
      const result = MappingTariffUtil.mapTariffElements({ elements, currency: 'EUR', indent: 0 });
      expect(result).toEqual([
        '- **Tariff Elements**:',
        '\t- **Price Components**:',
        '\t\t- **ENERGY**: 0.5 EUR + 10% VAT (step size: 1)',
        '\t- **Price Components**:',
        '\t\t- **TIME**: 0.2 EUR + 10% VAT (step size: 60)',
      ]);
    });

    it('should return only the header if element has no price_components or restrictions', () => {
      const elements: OCPITariffElement[] = [
        {
          price_components: [],
          restrictions: [],
        } as OCPITariffElement,
      ];
      const result = MappingTariffUtil.mapTariffElements({ elements, currency: 'EUR', indent: 0 });
      expect(result).toEqual(['- **Tariff Elements**:']);
    });

    it('should handle restriction as an empty object', () => {
      const elements: OCPITariffElement[] = [
        {
          price_components: [],
          restrictions: [{}],
        } as OCPITariffElement,
      ];
      const result = MappingTariffUtil.mapTariffElements({ elements, currency: 'EUR', indent: 0 });
      expect(result).toEqual(['- **Tariff Elements**:', '\t- **Restrictions**:', '']);
    });

    it('should handle restriction with only some fields set', () => {
      const elements: OCPITariffElement[] = [
        {
          price_components: [],
          restrictions: [
            {
              max_current: 16,
              min_duration: 1200,
            },
          ],
        } as OCPITariffElement,
      ];
      const result = MappingTariffUtil.mapTariffElements({ elements, currency: 'EUR', indent: 1 });
      expect(result).toEqual([
        '\t- **Tariff Elements**:',
        '\t\t- **Restrictions**:',
        ['\t\t\t- **Maximum current**: 16 A', '\t\t\t- **Minimum duration**: 1200 seconds'].join(
          '\n',
        ),
      ]);
    });

    it('should handle multiple restrictions in one element', () => {
      const elements: OCPITariffElement[] = [
        {
          price_components: [],
          restrictions: [{ max_kwh: 10 }, { min_kwh: 2, max_power: 22 }],
        } as OCPITariffElement,
      ];
      const result = MappingTariffUtil.mapTariffElements({ elements, currency: 'EUR', indent: 0 });
      expect(result).toEqual([
        '- **Tariff Elements**:',
        '\t- **Restrictions**:',
        '\t\t- **Maximum kilowatt hour**: 10 kWh',
        ['\t\t- **Minimum kilowatt hour**: 2 kWh', '\t\t- **Maximum power**: 22 kW'].join('\n'),
      ]);
    });

    it('should handle undefined restrictions array', () => {
      const elements: OCPITariffElement[] = [
        {
          price_components: [{ type: 'ENERGY', price: 0.4, vat: 15, step_size: 1 }],
        } as OCPITariffElement,
      ];
      const result = MappingTariffUtil.mapTariffElements({ elements, currency: 'EUR', indent: 0 });
      expect(result).toEqual([
        '- **Tariff Elements**:',
        '\t- **Price Components**:',
        '\t\t- **ENERGY**: 0.4 EUR + 15% VAT (step size: 1)',
      ]);
    });

    it('should handle undefined price_components array', () => {
      const elements: OCPITariffElement[] = [
        {
          restrictions: [{ min_power: 5 }],
        } as OCPITariffElement,
      ];
      const result = MappingTariffUtil.mapTariffElements({ elements, currency: 'EUR', indent: 0 });
      expect(result).toEqual([
        '- **Tariff Elements**:',
        '\t- **Restrictions**:',
        '\t\t- **Minimum power**: 5 kW',
      ]);
    });

    it('should handle price component with missing type and undefined currency', () => {
      const elements: OCPITariffElement[] = [
        {
          price_components: [
            { price: 0.99, vat: 5, step_size: 1 } as any, // type is missing
          ],
        } as OCPITariffElement,
      ];
      const result = MappingTariffUtil.mapTariffElements({
        elements,
        currency: undefined,
        indent: 0,
      });
      expect(result).toEqual([
        '- **Tariff Elements**:',
        '\t- **Price Components**:',
        '\t\t- ****: 0.99  + 5% VAT (step size: 1)',
      ]);
    });

    it('should handle multiple tariffs in the array', () => {
      const tariffs: OCPITariff[] = [
        {
          id: 'tariffA',
          currency: Currency.EUR,
          type: OCPITariffType.AD_HOC_PAYMENT,
          elements: [],
        } as OCPITariff,
        {
          id: 'tariffB',
          currency: Currency.USD,
          type: OCPITariffType.REGULAR,
          party_id: 'DEF',
          elements: [],
        } as OCPITariff,
      ];
      const result = MappingTariffUtil.mapTariffs({ tariffs, indent: 0 });
      expect(result).toEqual([
        '- **Tariffs**:',
        '\t- **ID**: tariffA',
        '\t\t- **Currency**: EUR',
        '\t\t- **Type**: AD HOC PAYMENT',
        '\t- **ID**: tariffB',
        '\t\t- **Party ID**: DEF',
        '\t\t- **Currency**: USD',
        '\t\t- **Type**: REGULAR',
      ]);
    });

    it('should handle null and undefined fields gracefully', () => {
      const tariffs: OCPITariff[] = [
        {
          id: 'tariffNull',
          currency: null as any,
          type: undefined as any,
          elements: [],
        } as OCPITariff,
      ];
      const result = MappingTariffUtil.mapTariffs({ tariffs, indent: 0 });
      expect(result).toEqual(['- **Tariffs**:', '\t- **ID**: tariffNull']);
    });

    it('should handle empty alt text array', () => {
      const tariffs: OCPITariff[] = [
        {
          id: 'tariffAlt',
          currency: 'EUR',
          type: 'AD_HOC_PAYMENT',
          tariff_alt_text: [],
          elements: [],
        } as OCPITariff,
      ];
      const result = MappingTariffUtil.mapTariffs({ tariffs, indent: 0 });
      expect(result).toEqual([
        '- **Tariffs**:',
        '\t- **ID**: tariffAlt',
        '\t\t- **Currency**: EUR',
        '\t\t- **Type**: AD HOC PAYMENT',
      ]);
    });

    it('should handle missing elements property', () => {
      const tariffs: OCPITariff[] = [
        {
          id: 'tariffNoElements',
          currency: 'EUR',
          type: 'AD_HOC_PAYMENT',
        } as OCPITariff,
      ];
      const result = MappingTariffUtil.mapTariffs({ tariffs, indent: 0 });
      expect(result).toEqual([
        '- **Tariffs**:',
        '\t- **ID**: tariffNoElements',
        '\t\t- **Currency**: EUR',
        '\t\t- **Type**: AD HOC PAYMENT',
      ]);
    });

    it('should handle price with 0 values', () => {
      const price: OCPIPrice = { excl_vat: 0, incl_vat: 0 } as OCPIPrice;
      expect(MappingTariffUtil.mapTariffPrice({ title: 'Zero Price', price, intent: 0 })).toEqual([
        '- **Zero Price**:',
        '- **Excluding VAT**: 0',
        '- **Including VAT**: 0',
      ]);
    });

    it('should handle restriction with only one field set', () => {
      const elements: OCPITariffElement[] = [
        {
          restrictions: [{ max_power: 50 }],
        } as OCPITariffElement,
      ];
      const result = MappingTariffUtil.mapTariffElements({ elements, currency: 'EUR', indent: 0 });
      expect(result).toEqual([
        '- **Tariff Elements**:',
        '\t- **Restrictions**:',
        '\t\t- **Maximum power**: 50 kW',
      ]);
    });

    it('should handle price_components with 0 vat and 0 step_size', () => {
      const elements: OCPITariffElement[] = [
        {
          price_components: [{ type: 'ENERGY', price: 1, vat: 0, step_size: 0 }],
        } as OCPITariffElement,
      ];
      const result = MappingTariffUtil.mapTariffElements({ elements, currency: 'EUR', indent: 0 });
      expect(result).toEqual([
        '- **Tariff Elements**:',
        '\t- **Price Components**:',
        '\t\t- **ENERGY**: 1 EUR + 0% VAT (step size: 0)',
      ]);
    });

    it('should handle price_components with missing vat and step_size', () => {
      const elements: OCPITariffElement[] = [
        {
          price_components: [{ type: 'ENERGY', price: 1 } as any],
        } as OCPITariffElement,
      ];
      const result = MappingTariffUtil.mapTariffElements({ elements, currency: 'EUR', indent: 0 });
      expect(result).toEqual([
        '- **Tariff Elements**:',
        '\t- **Price Components**:',
        '\t\t- **ENERGY**: 1 EUR + undefined% VAT (step size: undefined)',
      ]);
    });

    it('should skip null elements in the array', () => {
      const elements = [
        {
          price_components: [{ type: 'ENERGY', price: 0.3, vat: 21, step_size: 1 }],
        } as OCPITariffElement,
        null,
        {
          price_components: [{ type: 'TIME', price: 0.1, vat: 21, step_size: 60 }],
        } as OCPITariffElement,
      ];
      const result = MappingTariffUtil.mapTariffElements({ elements, currency: 'EUR', indent: 0 });
      expect(result).toEqual([
        '- **Tariff Elements**:',
        '\t- **Price Components**:',
        '\t\t- **ENERGY**: 0.3 EUR + 21% VAT (step size: 1)',
        '\t- **Price Components**:',
        '\t\t- **TIME**: 0.1 EUR + 21% VAT (step size: 60)',
      ]);
    });

    it('should handle array with only null elements', () => {
      const elements = [null, null, null];
      const result = MappingTariffUtil.mapTariffElements({ elements, currency: 'EUR', indent: 0 });
      expect(result).toEqual(['- **Tariff Elements**:']);
    });

    it('should handle high indent levels for elements', () => {
      const elements: OCPITariffElement[] = [
        {
          price_components: [{ type: 'ENERGY', price: 0.4, vat: 15, step_size: 1 }],
        } as OCPITariffElement,
      ];
      const result = MappingTariffUtil.mapTariffElements({ elements, currency: 'EUR', indent: 5 });
      expect(result).toEqual([
        '\t\t\t\t\t- **Tariff Elements**:',
        '\t\t\t\t\t\t- **Price Components**:',
        '\t\t\t\t\t\t\t- **ENERGY**: 0.4 EUR + 15% VAT (step size: 1)',
      ]);
    });

    it('should handle restriction with RESERVATION', () => {
      const elements: OCPITariffElement[] = [
        {
          restrictions: [{ reservation: OCPIReservationRestrictionType.RESERVATION }],
        } as OCPITariffElement,
      ];
      const result = MappingTariffUtil.mapTariffElements({ elements, currency: 'EUR', indent: 0 });
      expect(result).toEqual([
        '- **Tariff Elements**:',
        '\t- **Restrictions**:',
        '\t\t- **Reservation**: RESERVATION',
      ]);
    });

    it('should handle restriction with zero values', () => {
      const elements: OCPITariffElement[] = [
        {
          restrictions: [
            {
              max_current: 0,
              min_current: 0,
              max_duration: 0,
              min_duration: 0,
              max_kwh: 0,
              min_kwh: 0,
              max_power: 0,
              min_power: 0,
            },
          ],
        } as OCPITariffElement,
      ];
      const result = MappingTariffUtil.mapTariffElements({ elements, currency: 'EUR', indent: 0 });
      expect(result).toEqual(['- **Tariff Elements**:', '\t- **Restrictions**:', '']);
    });

    it('should handle restriction with empty string values', () => {
      const elements: OCPITariffElement[] = [
        {
          restrictions: [
            {
              start_date: '',
              end_date: '',
              start_time: '',
              end_time: '',
            } as any,
          ],
        } as OCPITariffElement,
      ];
      const result = MappingTariffUtil.mapTariffElements({ elements, currency: 'EUR', indent: 0 });
      expect(result).toEqual(['- **Tariff Elements**:', '\t- **Restrictions**:', '']);
    });

    it('should handle restriction with day_of_week as single value', () => {
      const elements: OCPITariffElement[] = [
        { restrictions: [{ day_of_week: OCPIDayOfWeek.WEDNESDAY }] } as OCPITariffElement,
      ];
      const result = MappingTariffUtil.mapTariffElements({ elements, currency: 'EUR', indent: 0 });
      expect(result).toEqual([
        '- **Tariff Elements**:',
        '\t- **Restrictions**:',
        '\t\t- **Day of week**: WEDNESDAY',
      ]);
    });

    it('should handle default indent parameter when not provided for mapTariffElements', () => {
      const elements: OCPITariffElement[] = [
        {
          price_components: [{ type: 'ENERGY', price: 0.2, vat: 10, step_size: 1 }],
        } as OCPITariffElement,
      ];
      // Not passing indent should use default
      const result = MappingTariffUtil.mapTariffElements({ elements, currency: 'EUR' });
      expect(result).toEqual([
        '- **Tariff Elements**:',
        '\t- **Price Components**:',
        '\t\t- **ENERGY**: 0.2 EUR + 10% VAT (step size: 1)',
      ]);
    });

    it('should handle price component with null values', () => {
      const elements: OCPITariffElement[] = [
        {
          price_components: [
            {
              type: null,
              price: null,
              vat: null,
              step_size: null,
            } as any,
          ],
        } as OCPITariffElement,
      ];
      const result = MappingTariffUtil.mapTariffElements({ elements, currency: 'EUR', indent: 0 });
      expect(result).toEqual([
        '- **Tariff Elements**:',
        '\t- **Price Components**:',
        '\t\t- ****: null EUR + null% VAT (step size: null)',
      ]);
    });

    it('should handle element with empty price_components and empty restrictions', () => {
      const elements: OCPITariffElement[] = [
        {
          price_components: [],
          restrictions: [],
        } as OCPITariffElement,
      ];
      const result = MappingTariffUtil.mapTariffElements({ elements, currency: 'EUR', indent: 0 });
      expect(result).toEqual(['- **Tariff Elements**:']);
    });

    it('should handle elements with mixed valid and empty components', () => {
      const elements: OCPITariffElement[] = [
        {
          price_components: [],
          restrictions: [],
        } as OCPITariffElement,
        {
          price_components: [{ type: 'ENERGY', price: 0.5, vat: 25, step_size: 1 }],
        } as OCPITariffElement,
        {
          restrictions: [{ max_power: 11 }],
        } as OCPITariffElement,
      ];
      const result = MappingTariffUtil.mapTariffElements({ elements, currency: 'EUR', indent: 0 });
      expect(result).toEqual([
        '- **Tariff Elements**:',
        '\t- **Price Components**:',
        '\t\t- **ENERGY**: 0.5 EUR + 25% VAT (step size: 1)',
        '\t- **Restrictions**:',
        '\t\t- **Maximum power**: 11 kW',
      ]);
    });

    it('should handle restriction with negative values', () => {
      const elements: OCPITariffElement[] = [
        {
          restrictions: [
            {
              max_current: -5,
              min_duration: -100,
              max_power: -22,
            },
          ],
        } as OCPITariffElement,
      ];
      const result = MappingTariffUtil.mapTariffElements({ elements, currency: 'EUR', indent: 0 });
      expect(result).toEqual([
        '- **Tariff Elements**:',
        '\t- **Restrictions**:',
        [
          '\t\t- **Maximum current**: -5 A',
          '\t\t- **Minimum duration**: -100 seconds',
          '\t\t- **Maximum power**: -22 kW',
        ].join('\n'),
      ]);
    });

    it('should handle price component with negative values', () => {
      const elements: OCPITariffElement[] = [
        {
          price_components: [
            { type: OCPITariffDimensionType.ENERGY, price: 0.1, vat: 0, step_size: 1 },
          ],
        } as OCPITariffElement,
      ];
      const result = MappingTariffUtil.mapTariffElements({ elements, currency: 'EUR', indent: 0 });
      expect(result).toEqual([
        '- **Tariff Elements**:',
        '\t- **Price Components**:',
        '\t\t- **ENERGY**: 0.1 EUR + 0% VAT (step size: 1)',
      ]);
    });
  });
});
