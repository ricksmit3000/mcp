import {
  ConnectorPrice,
  ConnectorPriceElement,
  ConnectorPriceElementComponentType,
  ConnectorPriceElementRestrictions,
  ConnectorPriceProductSubscriptionType,
  ConnectorPriceProductType,
  ConnectorPriceRestrictionsOverstayTimeUnit,
  ConnectorPriceRestrictionsReservationType,
  Currency,
  CurrencyUnit,
  DayOfWeek,
} from '@chargetrip/types';
import { MappingPricesUtil } from '../prices';

describe('MappingPricesUtil', () => {
  describe('mapStationPrices', () => {
    it('should return empty array if prices is undefined', () => {
      expect(MappingPricesUtil.mapStationPrices({ prices: undefined, indent: 1 })).toEqual([]);
    });

    it('should return empty array if prices is empty', () => {
      expect(MappingPricesUtil.mapStationPrices({ prices: [], indent: 1 })).toEqual([]);
    });

    it('should format prices with partner and partner_id', () => {
      const prices: ConnectorPrice[] = [
        {
          external_id: '',
          partner: 'TestPartner',
          partner_id: '123',
          product: {
            name: 'TestProduct',
            type: ConnectorPriceProductType.CPO_SUBSCRIPTION,
            description: 'desc',
            currency: CurrencyUnit.EUR,
            subscription_type: ConnectorPriceProductSubscriptionType.MONTHLY,
            subscription_fee_excl_vat: 10,
          },
          last_updated: '2024-06-01',
          elements: [],
        },
      ];
      const result = MappingPricesUtil.mapStationPrices({ prices, indent: 0 });
      expect(result).toEqual([
        '- **Prices**:',
        '\t- **Partner**: TestPartner',
        '\t\t- **Partner ID**: 123',
        '\t\t- **Product**:',
        '\t\t\t- **Name**: TestProduct',
        '\t\t\t- **Type**: cpo_subscription',
        '\t\t\t- **Description**: desc',
        '\t\t\t- **Currency**: EUR',
        '\t\t\t- **Subscription type**: monthly',
        '\t\t\t- **Subscription fee excluding VAT**: 10',
        '\t\t- **Last updated**: 2024-06-01',
      ]);
    });

    it('should format prices with connector price elements', () => {
      const prices: ConnectorPrice[] = [
        {
          external_id: '',
          partner_id: '',
          partner: 'TestPartner',
          product: {
            name: 'TestProduct',
            currency: CurrencyUnit.USD,
            description: '',
            subscription_fee_excl_vat: 0,
            subscription_type: ConnectorPriceProductSubscriptionType.NOT_APPLICABLE,
            type: ConnectorPriceProductType.AD_HOC,
          },
          elements: [
            {
              components: [
                {
                  type: ConnectorPriceElementComponentType.ENERGY,
                  price_excl_vat: 0.25,
                  vat: 21,
                  step_size: 1,
                },
              ],
              restrictions: {
                day_of_week: [DayOfWeek.MONDAY, DayOfWeek.TUESDAY],
              },
            },
          ],
        },
      ];
      const result = MappingPricesUtil.mapStationPrices({ prices, indent: 1 });
      expect(result).toEqual([
        '\t- **Prices**:',
        '\t\t- **Partner**: TestPartner',
        '\t\t\t- **Product**:',
        '\t\t\t\t- **Name**: TestProduct',
        '\t\t\t\t- **Type**: ad_hoc',
        '\t\t\t\t- **Currency**: USD',
        '\t\t\t\t- **Subscription type**: not applicable',
        '\t\t\t\t- **Subscription fee excluding VAT**: 0',
        '\t\t\t- **Elements**:',
        '\t\t\t\t- **Components**:',
        '\t\t\t\t\t- **energy**: 0.25 USD + 21% VAT (step size: 1)',
        '\t\t\t\t- **Restrictions**:',
        '\t\t\t\t\t- **Day of week**: monday, tuesday',
      ]);
    });

    it('should handle multiple prices', () => {
      const prices: ConnectorPrice[] = [
        {
          external_id: '',
          partner_id: '',
          partner: 'Partner1',
          product: {
            name: 'Product1',
            currency: CurrencyUnit.EUR,
            description: '',
            subscription_fee_excl_vat: 0,
            subscription_type: ConnectorPriceProductSubscriptionType.NOT_APPLICABLE,
            type: ConnectorPriceProductType.AD_HOC,
          },
          elements: [],
        },
        {
          external_id: '',
          partner_id: '',
          partner: 'Partner2',
          product: {
            name: 'Product2',
            currency: CurrencyUnit.USD,
            description: '',
            subscription_fee_excl_vat: 0,
            subscription_type: ConnectorPriceProductSubscriptionType.NOT_APPLICABLE,
            type: ConnectorPriceProductType.AD_HOC,
          },
          elements: [],
        },
      ];
      const result = MappingPricesUtil.mapStationPrices({ prices, indent: 0 });
      expect(result).toEqual([
        '- **Prices**:',
        '\t- **Partner**: Partner1',
        '\t\t- **Product**:',
        '\t\t\t- **Name**: Product1',
        '\t\t\t- **Type**: ad_hoc',
        '\t\t\t- **Currency**: EUR',
        '\t\t\t- **Subscription type**: not applicable',
        '\t\t\t- **Subscription fee excluding VAT**: 0',
        '\t- **Partner**: Partner2',
        '\t\t- **Product**:',
        '\t\t\t- **Name**: Product2',
        '\t\t\t- **Type**: ad_hoc',
        '\t\t\t- **Currency**: USD',
        '\t\t\t- **Subscription type**: not applicable',
        '\t\t\t- **Subscription fee excluding VAT**: 0',
      ]);
    });

    it('should handle prices with only partner_id and no partner', () => {
      const prices: ConnectorPrice[] = [
        {
          external_id: '',
          partner_id: '456',
          product: {
            name: '',
            description: '',
            currency: CurrencyUnit.GBP,
            subscription_fee_excl_vat: 0,
            subscription_type: ConnectorPriceProductSubscriptionType.NOT_APPLICABLE,
            type: ConnectorPriceProductType.AD_HOC,
          },
          elements: [],
        },
      ];
      const result = MappingPricesUtil.mapStationPrices({ prices, indent: 0 });
      expect(result).toEqual([
        '- **Prices**:',
        '\t\t- **Partner ID**: 456',
        '\t\t- **Product**:',
        '\t\t\t- **Type**: ad_hoc',
        '\t\t\t- **Currency**: GBP',
        '\t\t\t- **Subscription type**: not applicable',
        '\t\t\t- **Subscription fee excluding VAT**: 0',
      ]);
    });

    it('should handle prices with only last_updated and no other fields', () => {
      const prices: ConnectorPrice[] = [
        {
          external_id: '',
          partner_id: '',
          product: {
            name: '',
            description: '',
            currency: CurrencyUnit.GBP,
            subscription_fee_excl_vat: 0,
            subscription_type: ConnectorPriceProductSubscriptionType.NOT_APPLICABLE,
            type: ConnectorPriceProductType.AD_HOC,
          },
          last_updated: '2024-07-15T10:30:00Z',
          elements: [],
        },
      ];
      const result = MappingPricesUtil.mapStationPrices({ prices, indent: 1 });
      expect(result).toEqual([
        '\t- **Prices**:',
        '\t\t\t- **Product**:',
        '\t\t\t\t- **Type**: ad_hoc',
        '\t\t\t\t- **Currency**: GBP',
        '\t\t\t\t- **Subscription type**: not applicable',
        '\t\t\t\t- **Subscription fee excluding VAT**: 0',
        '\t\t\t- **Last updated**: 2024-07-15T10:30:00Z',
      ]);
    });

    it('should handle prices with product having only some fields', () => {
      const prices: ConnectorPrice[] = [
        {
          external_id: '',
          partner_id: '',
          partner: 'PartialProduct',
          product: {
            name: 'BasicPlan',
            description: '',
            currency: CurrencyUnit.GBP,
            subscription_fee_excl_vat: 0,
            subscription_type: ConnectorPriceProductSubscriptionType.NOT_APPLICABLE,
            type: ConnectorPriceProductType.AD_HOC,
          },
          elements: [],
        },
      ];
      const result = MappingPricesUtil.mapStationPrices({ prices, indent: 0 });
      expect(result).toEqual([
        '- **Prices**:',
        '\t- **Partner**: PartialProduct',
        '\t\t- **Product**:',
        '\t\t\t- **Name**: BasicPlan',
        '\t\t\t- **Type**: ad_hoc',
        '\t\t\t- **Currency**: GBP',
        '\t\t\t- **Subscription type**: not applicable',
        '\t\t\t- **Subscription fee excluding VAT**: 0',
      ]);
    });

    it('should handle prices with product having only subscription fields', () => {
      const prices: ConnectorPrice[] = [
        {
          external_id: '',
          partner_id: '',
          product: {
            currency: CurrencyUnit.EUR,
            description: '',
            name: '',
            type: ConnectorPriceProductType.MSP,
            subscription_type: ConnectorPriceProductSubscriptionType.YEARLY,
            subscription_fee_excl_vat: 120,
          },
          elements: [],
        },
      ];
      const result = MappingPricesUtil.mapStationPrices({ prices, indent: 0 });
      expect(result).toEqual([
        '- **Prices**:',
        '\t\t- **Product**:',
        '\t\t\t- **Type**: msp',
        '\t\t\t- **Currency**: EUR',
        '\t\t\t- **Subscription type**: yearly',
        '\t\t\t- **Subscription fee excluding VAT**: 120',
      ]);
    });

    it('should handle prices with empty product object', () => {
      const prices: ConnectorPrice[] = [
        {
          external_id: '',
          partner_id: '',
          partner: 'EmptyProduct',
          product: {
            name: 'Premium',
            type: ConnectorPriceProductType.AD_HOC,
            description: 'Premium charging service',
            currency: CurrencyUnit.EUR,
            subscription_fee_excl_vat: 0,
            subscription_type: ConnectorPriceProductSubscriptionType.NOT_APPLICABLE,
          },
          elements: [],
        },
      ];
      const result = MappingPricesUtil.mapStationPrices({ prices, indent: 2 });
      expect(result).toEqual([
        '\t\t- **Prices**:',
        '\t\t\t- **Partner**: EmptyProduct',
        '\t\t\t\t- **Product**:',
        '\t\t\t\t\t- **Name**: Premium',
        '\t\t\t\t\t- **Type**: ad_hoc',
        '\t\t\t\t\t- **Description**: Premium charging service',
        '\t\t\t\t\t- **Currency**: EUR',
        '\t\t\t\t\t- **Subscription type**: not applicable',
        '\t\t\t\t\t- **Subscription fee excluding VAT**: 0',
      ]);
    });

    it('should handle complex pricing with nested elements and restrictions', () => {
      const prices: ConnectorPrice[] = [
        {
          partner: 'ComplexPartner',
          partner_id: 'CP001',
          external_id: '',
          product: {
            name: 'Premium',
            type: ConnectorPriceProductType.AD_HOC,
            description: 'Premium charging service',
            currency: CurrencyUnit.EUR,
            subscription_fee_excl_vat: 0,
            subscription_type: ConnectorPriceProductSubscriptionType.NOT_APPLICABLE,
          },
          last_updated: '2024-06-15T14:22:00Z',
          elements: [
            {
              components: [
                {
                  type: ConnectorPriceElementComponentType.ENERGY,
                  price_excl_vat: 0.35,
                  vat: 21,
                  step_size: 1,
                },
              ],
              restrictions: {
                day_of_week: [DayOfWeek.MONDAY, DayOfWeek.TUESDAY, DayOfWeek.WEDNESDAY],
                start_time: '09:00',
                end_time: '17:00',
                maximum_power: 50,
                overstay_battery_percentage: {
                  unit: ConnectorPriceRestrictionsOverstayTimeUnit.MINUTES,
                  maximum: 80,
                },
              },
            },
          ],
        },
      ];
      const result = MappingPricesUtil.mapStationPrices({ prices, indent: 1 });
      expect(result).toEqual([
        '\t- **Prices**:',
        '\t\t- **Partner**: ComplexPartner',
        '\t\t\t- **Partner ID**: CP001',
        '\t\t\t- **Product**:',
        '\t\t\t\t- **Name**: Premium',
        '\t\t\t\t- **Type**: ad_hoc',
        '\t\t\t\t- **Description**: Premium charging service',
        '\t\t\t\t- **Currency**: EUR',
        '\t\t\t\t- **Subscription type**: not applicable',
        '\t\t\t\t- **Subscription fee excluding VAT**: 0',
        '\t\t\t- **Last updated**: 2024-06-15T14:22:00Z',
        '\t\t\t- **Elements**:',
        '\t\t\t\t- **Components**:',
        '\t\t\t\t\t- **energy**: 0.35 EUR + 21% VAT (step size: 1)',
        '\t\t\t\t- **Restrictions**:',
        '\t\t\t\t\t- **Day of week**: monday, tuesday, wednesday',
        '\t\t\t\t\t- **Start time**: 09:00',
        '\t\t\t\t\t- **End time**: 17:00',
        '\t\t\t\t\t- **Maximum power**: 50 kW',
        '\t\t\t\t\t- **Overstay battery percentage**:',
        '\t\t\t\t\t\t- **Unit**: minutes',
        '\t\t\t\t\t\t- **Maximum**: 80',
      ]);
    });

    it('should handle prices with zero subscription fee', () => {
      const prices: ConnectorPrice[] = [
        {
          external_id: '',
          partner_id: '',
          product: {
            name: 'FreeTier',
            currency: CurrencyUnit.USD,
            description: '',
            subscription_fee_excl_vat: 0,
            subscription_type: ConnectorPriceProductSubscriptionType.NOT_APPLICABLE,
            type: ConnectorPriceProductType.AD_HOC,
          },
          elements: [],
        },
      ];
      const result = MappingPricesUtil.mapStationPrices({ prices, indent: 0 });
      expect(result).toEqual([
        '- **Prices**:',
        '\t\t- **Product**:',
        '\t\t\t- **Name**: FreeTier',
        '\t\t\t- **Type**: ad_hoc',
        '\t\t\t- **Currency**: USD',
        '\t\t\t- **Subscription type**: not applicable',
        '\t\t\t- **Subscription fee excluding VAT**: 0',
      ]);
    });

    it('should handle prices with higher indent levels', () => {
      const prices: ConnectorPrice[] = [
        {
          external_id: '',
          partner_id: '',
          product: {
            currency: CurrencyUnit.USD,
            description: '',
            name: '',
            subscription_fee_excl_vat: 0,
            subscription_type: ConnectorPriceProductSubscriptionType.NOT_APPLICABLE,
            type: ConnectorPriceProductType.AD_HOC,
          },
          partner: 'HighIndent',
          elements: [],
        },
      ];
      const result = MappingPricesUtil.mapStationPrices({ prices, indent: 5 });
      expect(result).toEqual([
        '\t\t\t\t\t- **Prices**:',
        '\t\t\t\t\t\t- **Partner**: HighIndent',
        '\t\t\t\t\t\t\t- **Product**:',
        '\t\t\t\t\t\t\t\t- **Type**: ad_hoc',
        '\t\t\t\t\t\t\t\t- **Currency**: USD',
        '\t\t\t\t\t\t\t\t- **Subscription type**: not applicable',
        '\t\t\t\t\t\t\t\t- **Subscription fee excluding VAT**: 0',
      ]);
    });
  });

  describe('mapStationConnectorPriceElements', () => {
    it('should return empty array if elements is undefined', () => {
      expect(
        MappingPricesUtil.mapStationConnectorPriceElements({
          elements: undefined,
          currency: 'EUR',
          indent: 0,
        }),
      ).toEqual([]);
    });

    it('should return empty array if elements is empty', () => {
      expect(
        MappingPricesUtil.mapStationConnectorPriceElements({
          elements: [],
          currency: 'EUR',
          indent: 0,
        }),
      ).toEqual([]);
    });

    it('should format connector price elements with components', () => {
      const elements: ConnectorPriceElement[] = [
        {
          components: [
            {
              type: ConnectorPriceElementComponentType.ENERGY,
              price_excl_vat: 0.5,
              vat: 20,
              step_size: 1,
            },
            {
              type: ConnectorPriceElementComponentType.TIME,
              price_excl_vat: 1.2,
              vat: 10,
              step_size: 15,
            },
          ],
          restrictions: {},
        },
      ];
      const result = MappingPricesUtil.mapStationConnectorPriceElements({
        elements,
        currency: 'EUR',
        indent: 0,
      });
      expect(result).toEqual([
        '- **Elements**:',
        '\t- **Components**:',
        '\t\t- **energy**: 0.5 EUR + 20% VAT (step size: 1)',
        '\t\t- **time**: 1.2 EUR + 10% VAT (step size: 15)',
      ]);
    });

    it('should format connector price elements with restrictions', () => {
      const elements: ConnectorPriceElement[] = [
        {
          components: [],
          restrictions: {
            day_of_week: [DayOfWeek.WEDNESDAY],
            start_date: '2024-06-01',
            maximum_current: 32,
          },
        },
      ];
      const result = MappingPricesUtil.mapStationConnectorPriceElements({
        elements,
        currency: 'USD',
        indent: 1,
      });
      expect(result).toEqual([
        '\t- **Elements**:',
        '\t\t- **Restrictions**:',
        '\t\t\t- **Day of week**: wednesday',
        '\t\t\t- **Start date**: 2024-06-01',
        '\t\t\t- **Maximum current**: 32 A',
      ]);
    });

    it('should format connector price elements with both components and restrictions', () => {
      const elements: ConnectorPriceElement[] = [
        {
          components: [
            {
              type: ConnectorPriceElementComponentType.ENERGY,
              price_excl_vat: 0.3,
              vat: 5,
              step_size: 2,
            },
          ],
          restrictions: {
            minimum_duration: 60,
          },
        },
      ];
      const result = MappingPricesUtil.mapStationConnectorPriceElements({
        elements,
        currency: Currency.USD,
        indent: 2,
      });
      expect(result).toEqual([
        '\t\t- **Elements**:',
        '\t\t\t- **Components**:',
        '\t\t\t\t- **energy**: 0.3 USD + 5% VAT (step size: 2)',
        '\t\t\t- **Restrictions**:',
        '\t\t\t\t- **Minimum duration**: 60 seconds',
      ]);
    });

    it('should handle multiple elements', () => {
      const elements: ConnectorPriceElement[] = [
        {
          components: [
            {
              type: ConnectorPriceElementComponentType.ENERGY,
              price_excl_vat: 0.2,
              vat: 15,
              step_size: 1,
            },
          ],
          restrictions: {},
        },
        {
          components: [],
          restrictions: {
            maximum_power: 50,
          },
        },
      ];
      const result = MappingPricesUtil.mapStationConnectorPriceElements({
        elements,
        currency: Currency.EUR,
      });
      expect(result).toEqual([
        '- **Elements**:',
        '\t- **Components**:',
        '\t\t- **energy**: 0.2 EUR + 15% VAT (step size: 1)',
        '\t- **Restrictions**:',
        '\t\t- **Maximum power**: 50 kW',
      ]);
    });

    it('should format connector price elements with only restrictions and no components', () => {
      const elements: ConnectorPriceElement[] = [
        {
          components: [],
          restrictions: {
            minimum_kwh: 5,
            maximum_kwh: 50,
            reservation: ConnectorPriceRestrictionsReservationType.RESERVATION,
          },
        },
      ];
      const result = MappingPricesUtil.mapStationConnectorPriceElements({
        elements,
        currency: 'EUR',
        indent: 1,
      });
      expect(result).toEqual([
        '\t- **Elements**:',
        '\t\t- **Restrictions**:',
        '\t\t\t- **Reservation**: reservation',
        '\t\t\t- **Maximum kilowatt hour**: 50 kWh',
        '\t\t\t- **Minimum kilowatt hour**: 5 kWh',
      ]);
    });

    it('should format connector price elements with overstay battery percentage restrictions', () => {
      const elements: ConnectorPriceElement[] = [
        {
          components: [],
          restrictions: {
            overstay_battery_percentage: {
              unit: ConnectorPriceRestrictionsOverstayTimeUnit.MINUTES,
              minimum: 20,
              maximum: 80,
            },
          },
        },
      ];
      const result = MappingPricesUtil.mapStationConnectorPriceElements({
        elements,
        currency: 'EUR',
        indent: 0,
      });
      expect(result).toEqual([
        '- **Elements**:',
        '\t- **Restrictions**:',
        '\t\t- **Overstay battery percentage**:',
        '\t\t\t- **Unit**: minutes',
        '\t\t\t- **Maximum**: 80',
        '\t\t\t- **Minimum**: 20',
      ]);
    });

    it('should format connector price elements with overstay duration restrictions', () => {
      const elements: ConnectorPriceElement[] = [
        {
          components: [],
          restrictions: {
            overstay_time: {
              unit: ConnectorPriceRestrictionsOverstayTimeUnit.MINUTES,
              minimum: 10,
              maximum: 120,
            },
          },
        },
      ];
      const result = MappingPricesUtil.mapStationConnectorPriceElements({
        elements,
        currency: 'EUR',
        indent: 2,
      });
      expect(result).toEqual([
        '\t\t- **Elements**:',
        '\t\t\t- **Restrictions**:',
        '\t\t\t\t- **Overstay duration**:',
        '\t\t\t\t\t- **Unit**: minutes',
        '\t\t\t\t\t- **Maximum**: 120',
        '\t\t\t\t\t- **Minimum**: 10',
      ]);
    });

    it('should format connector price elements without currency', () => {
      const elements: ConnectorPriceElement[] = [
        {
          components: [
            {
              type: ConnectorPriceElementComponentType.ENERGY,
              price_excl_vat: 0.4,
              vat: 18,
              step_size: 1,
            },
          ],
          restrictions: {},
        },
      ];
      const result = MappingPricesUtil.mapStationConnectorPriceElements({
        elements,
        currency: undefined,
        indent: 0,
      });
      expect(result).toEqual([
        '- **Elements**:',
        '\t- **Components**:',
        '\t\t- **energy**: 0.4  + 18% VAT (step size: 1)',
      ]);
    });

    it('should format connector price elements with emsp contract date restrictions', () => {
      const elements: ConnectorPriceElement[] = [
        {
          components: [],
          restrictions: {
            emsp_contract_date: {
              name: 'ContractA',
              from: '2024-01-01',
              to: '2024-12-31',
            },
          },
        },
      ];
      const result = MappingPricesUtil.mapStationConnectorPriceElements({
        elements,
        currency: 'EUR',
        indent: 1,
      });
      expect(result).toEqual([
        '\t- **Elements**:',
        '\t\t- **Restrictions**:',
        '\t\t\t- **eMSP contract date**:',
        '\t\t\t\t- **Name**: ContractA%',
        '\t\t\t\t- **From**: 2024-01-01%',
        '\t\t\t\t- **To**: 2024-12-31%',
      ]);
    });

    it('should handle connector price elements with no components and no restrictions', () => {
      const elements: ConnectorPriceElement[] = [{ components: [] }];
      const result = MappingPricesUtil.mapStationConnectorPriceElements({
        elements,
        currency: 'EUR',
        indent: 0,
      });
      expect(result).toEqual([]);
    });

    it('should handle connector price elements with null restrictions', () => {
      const elements: ConnectorPriceElement[] = [
        {
          components: [
            {
              type: ConnectorPriceElementComponentType.TIME,
              price_excl_vat: 2.5,
              vat: 5,
              step_size: 30,
            },
          ],
          restrictions: null,
        },
      ];
      const result = MappingPricesUtil.mapStationConnectorPriceElements({
        elements,
        currency: 'USD',
        indent: 1,
      });
      expect(result).toEqual([
        '\t- **Elements**:',
        '\t\t- **Components**:',
        '\t\t\t- **time**: 2.5 USD + 5% VAT (step size: 30)',
      ]);
    });

    it('should handle connector price elements with undefined restrictions', () => {
      const elements: ConnectorPriceElement[] = [
        {
          components: [
            {
              type: ConnectorPriceElementComponentType.ENERGY,
              price_excl_vat: 0.7,
              vat: 7,
              step_size: 1,
            },
          ],
        },
      ];
      const result = MappingPricesUtil.mapStationConnectorPriceElements({
        elements,
        currency: 'EUR',
        indent: 2,
      });
      expect(result).toEqual([
        '\t\t- **Elements**:',
        '\t\t\t- **Components**:',
        '\t\t\t\t- **energy**: 0.7 EUR + 7% VAT (step size: 1)',
      ]);
    });
  });

  describe('mapStationConnectorPriceElementsRestrictions', () => {
    it('should return empty array if restrictions is undefined', () => {
      expect(
        MappingPricesUtil.mapStationConnectorPriceElementsRestrictions({
          restrictions: undefined,
          indent: 0,
        }),
      ).toEqual([]);
    });

    it('should return empty array if restrictions is null', () => {
      expect(
        MappingPricesUtil.mapStationConnectorPriceElementsRestrictions({
          restrictions: null as any,
          indent: 0,
        }),
      ).toEqual([]);
    });

    it('should format restrictions with all basic fields', () => {
      const restrictions: ConnectorPriceElementRestrictions = {
        day_of_week: [DayOfWeek.MONDAY, DayOfWeek.FRIDAY],
        start_date: '2024-06-01',
        start_time: '08:00',
        end_date: '2024-06-02',
        end_time: '18:00',
        reservation: ConnectorPriceRestrictionsReservationType.RESERVATION,
        maximum_current: 32,
        minimum_current: 16,
        maximum_duration: 3600,
        minimum_duration: 600,
        maximum_kwh: 100,
        minimum_kwh: 10,
        maximum_power: 50,
        minimum_power: 5,
        maximum_price: 200,
        minimum_price: 20,
      };
      expect(
        MappingPricesUtil.mapStationConnectorPriceElementsRestrictions({ restrictions, indent: 1 }),
      ).toEqual([
        '\t- **Restrictions**:',
        '\t\t- **Day of week**: monday, friday',
        '\t\t- **Start date**: 2024-06-01',
        '\t\t- **Start time**: 08:00',
        '\t\t- **End date**: 2024-06-02',
        '\t\t- **End time**: 18:00',
        '\t\t- **Reservation**: reservation',
        '\t\t- **Maximum current**: 32 A',
        '\t\t- **Minimum current**: 16 A',
        '\t\t- **Maximum duration**: 3600 seconds',
        '\t\t- **Minimum duration**: 600 seconds',
        '\t\t- **Maximum kilowatt hour**: 100 kWh',
        '\t\t- **Minimum kilowatt hour**: 10 kWh',
        '\t\t- **Maximum power**: 50 kW',
        '\t\t- **Minimum power**: 5 kW',
        '\t\t- **Maximum price**: 200',
        '\t\t- **Minimum price**: 20',
      ]);
    });

    it('should format restrictions with overstay battery percentage', () => {
      const restrictions: ConnectorPriceElementRestrictions = {
        overstay_battery_percentage: {
          unit: ConnectorPriceRestrictionsOverstayTimeUnit.MINUTES,
          maximum: 90,
          minimum: 10,
        },
      };
      expect(
        MappingPricesUtil.mapStationConnectorPriceElementsRestrictions({ restrictions, indent: 0 }),
      ).toEqual([
        '- **Restrictions**:',
        '\t- **Overstay battery percentage**:',
        '\t\t- **Unit**: minutes',
        '\t\t- **Maximum**: 90',
        '\t\t- **Minimum**: 10',
      ]);
    });

    it('should format restrictions with overstay duration', () => {
      const restrictions: ConnectorPriceElementRestrictions = {
        overstay_time: {
          unit: ConnectorPriceRestrictionsOverstayTimeUnit.MINUTES,
          maximum: 120,
          minimum: 30,
        },
      };
      expect(
        MappingPricesUtil.mapStationConnectorPriceElementsRestrictions({ restrictions, indent: 2 }),
      ).toEqual([
        '\t\t- **Restrictions**:',
        '\t\t\t- **Overstay duration**:',
        '\t\t\t\t- **Unit**: minutes',
        '\t\t\t\t- **Maximum**: 120',
        '\t\t\t\t- **Minimum**: 30',
      ]);
    });

    it('should format restrictions with emsp contract date', () => {
      const restrictions = {
        emsp_contract_date: {
          name: 'ContractB',
          from: '2024-01-01',
          to: '2024-12-31',
        },
      };
      expect(
        MappingPricesUtil.mapStationConnectorPriceElementsRestrictions({ restrictions, indent: 1 }),
      ).toEqual([
        '\t- **Restrictions**:',
        '\t\t- **eMSP contract date**:',
        '\t\t\t- **Name**: ContractB%',
        '\t\t\t- **From**: 2024-01-01%',
        '\t\t\t- **To**: 2024-12-31%',
      ]);
    });

    it('should format restrictions with only one field', () => {
      const restrictions = {
        maximum_power: 22,
      };
      expect(
        MappingPricesUtil.mapStationConnectorPriceElementsRestrictions({ restrictions, indent: 0 }),
      ).toEqual(['- **Restrictions**:', '\t- **Maximum power**: 22 kW']);
    });

    it('should handle restrictions with no fields', () => {
      expect(
        MappingPricesUtil.mapStationConnectorPriceElementsRestrictions({
          restrictions: {},
          indent: 0,
        }),
      ).toEqual([]);
    });

    it('should format restrictions with maximum_current and minimum_current without indent', () => {
      const restrictions = {
        maximum_current: 40,
        minimum_current: 10,
      };
      expect(
        MappingPricesUtil.mapStationConnectorPriceElementsRestrictions({ restrictions }),
      ).toEqual([
        '- **Restrictions**:',
        '\t- **Maximum current**: 40 A',
        '\t- **Minimum current**: 10 A',
      ]);
    });
  });

  describe('mapStationConnectorPriceElementsRestrictionsOverstayBattery', () => {
    it('should return empty array if restrictions is undefined', () => {
      expect(
        MappingPricesUtil.mapStationConnectorPriceElementsRestrictionsOverstayBattery({
          restrictions: undefined,
          indent: 0,
        }),
      ).toEqual([]);
    });

    it('should return empty array if restrictions is null', () => {
      expect(
        MappingPricesUtil.mapStationConnectorPriceElementsRestrictionsOverstayBattery({
          restrictions: null as any,
          indent: 0,
        }),
      ).toEqual([]);
    });

    it('should return empty array if overstay_battery_percentage is missing', () => {
      const restrictions = {};
      expect(
        MappingPricesUtil.mapStationConnectorPriceElementsRestrictionsOverstayBattery({
          restrictions,
          indent: 1,
        }),
      ).toEqual([]);
    });

    it('should format overstay_battery_percentage with all fields', () => {
      const restrictions: ConnectorPriceElementRestrictions = {
        overstay_battery_percentage: {
          unit: ConnectorPriceRestrictionsOverstayTimeUnit.MINUTES,
          maximum: 80,
          minimum: 20,
        },
      };
      expect(
        MappingPricesUtil.mapStationConnectorPriceElementsRestrictionsOverstayBattery({
          restrictions,
          indent: 2,
        }),
      ).toEqual([
        '\t\t- **Overstay battery percentage**:',
        '\t\t\t- **Unit**: minutes',
        '\t\t\t- **Maximum**: 80',
        '\t\t\t- **Minimum**: 20',
      ]);
    });

    it('should format overstay_battery_percentage with only unit', () => {
      const restrictions: ConnectorPriceElementRestrictions = {
        overstay_battery_percentage: {
          unit: ConnectorPriceRestrictionsOverstayTimeUnit.SECONDS,
        },
      };
      expect(
        MappingPricesUtil.mapStationConnectorPriceElementsRestrictionsOverstayBattery({
          restrictions,
        }),
      ).toEqual(['- **Overstay battery percentage**:', '\t- **Unit**: seconds']);
    });

    it('should format overstay_battery_percentage with only maximum', () => {
      const restrictions = {
        overstay_battery_percentage: {
          maximum: 90,
        },
      };
      expect(
        MappingPricesUtil.mapStationConnectorPriceElementsRestrictionsOverstayBattery({
          restrictions,
          indent: 1,
        }),
      ).toEqual(['\t- **Overstay battery percentage**:', '\t\t- **Maximum**: 90']);
    });

    it('should format overstay_battery_percentage with only minimum', () => {
      const restrictions = {
        overstay_battery_percentage: {
          minimum: 10,
        },
      };
      expect(
        MappingPricesUtil.mapStationConnectorPriceElementsRestrictionsOverstayBattery({
          restrictions,
          indent: 2,
        }),
      ).toEqual(['\t\t- **Overstay battery percentage**:', '\t\t\t- **Minimum**: 10']);
    });

    it('should handle overstay_battery_percentage with no fields', () => {
      const restrictions = {
        overstay_battery_percentage: {},
      };
      expect(
        MappingPricesUtil.mapStationConnectorPriceElementsRestrictionsOverstayBattery({
          restrictions,
          indent: 0,
        }),
      ).toEqual([]);
    });
  });

  describe('mapStationConnectorPriceElementsRestrictionsOverstayDuration', () => {
    it('should return empty array if restrictions is undefined', () => {
      expect(
        MappingPricesUtil.mapStationConnectorPriceElementsRestrictionsOverstayDuration({
          restrictions: undefined,
          indent: 0,
        }),
      ).toEqual([]);
    });

    it('should return empty array if restrictions is null', () => {
      expect(
        MappingPricesUtil.mapStationConnectorPriceElementsRestrictionsOverstayDuration({
          restrictions: null as any,
          indent: 0,
        }),
      ).toEqual([]);
    });

    it('should return empty array if overstay_time is missing', () => {
      const restrictions = {};
      expect(
        MappingPricesUtil.mapStationConnectorPriceElementsRestrictionsOverstayDuration({
          restrictions,
          indent: 1,
        }),
      ).toEqual([]);
    });

    it('should format overstay_time with all fields', () => {
      const restrictions: ConnectorPriceElementRestrictions = {
        overstay_time: {
          unit: ConnectorPriceRestrictionsOverstayTimeUnit.MINUTES,
          maximum: 120,
          minimum: 30,
        },
      };
      expect(
        MappingPricesUtil.mapStationConnectorPriceElementsRestrictionsOverstayDuration({
          restrictions,
          indent: 2,
        }),
      ).toEqual([
        '\t\t- **Overstay duration**:',
        '\t\t\t- **Unit**: minutes',
        '\t\t\t- **Maximum**: 120',
        '\t\t\t- **Minimum**: 30',
      ]);
    });

    it('should format overstay_time with only unit', () => {
      const restrictions: ConnectorPriceElementRestrictions = {
        overstay_time: {
          unit: ConnectorPriceRestrictionsOverstayTimeUnit.HOURS,
        },
      };
      expect(
        MappingPricesUtil.mapStationConnectorPriceElementsRestrictionsOverstayDuration({
          restrictions,
        }),
      ).toEqual(['- **Overstay duration**:', '\t- **Unit**: hours']);
    });

    it('should format overstay_time with only maximum', () => {
      const restrictions = {
        overstay_time: {
          maximum: 60,
        },
      };
      expect(
        MappingPricesUtil.mapStationConnectorPriceElementsRestrictionsOverstayDuration({
          restrictions,
          indent: 1,
        }),
      ).toEqual(['\t- **Overstay duration**:', '\t\t- **Maximum**: 60']);
    });

    it('should format overstay_time with only minimum', () => {
      const restrictions = {
        overstay_time: {
          minimum: 15,
        },
      };
      expect(
        MappingPricesUtil.mapStationConnectorPriceElementsRestrictionsOverstayDuration({
          restrictions,
          indent: 2,
        }),
      ).toEqual(['\t\t- **Overstay duration**:', '\t\t\t- **Minimum**: 15']);
    });

    it('should handle overstay_time with no fields', () => {
      const restrictions = {
        overstay_time: {},
      };
      expect(
        MappingPricesUtil.mapStationConnectorPriceElementsRestrictionsOverstayDuration({
          restrictions,
          indent: 0,
        }),
      ).toEqual([]);
    });
  });

  describe('mapStationConnectorPriceElementsRestrictionsEmsp', () => {
    it('should return empty array if restrictions is undefined', () => {
      expect(
        MappingPricesUtil.mapStationConnectorPriceElementsRestrictionsEmsp({
          restrictions: undefined,
          indent: 0,
        }),
      ).toEqual([]);
    });

    it('should return empty array if restrictions is null', () => {
      expect(
        MappingPricesUtil.mapStationConnectorPriceElementsRestrictionsEmsp({
          restrictions: null as any,
          indent: 0,
        }),
      ).toEqual([]);
    });

    it('should return empty array if emsp_contract_date is missing', () => {
      const restrictions = {};
      expect(
        MappingPricesUtil.mapStationConnectorPriceElementsRestrictionsEmsp({
          restrictions,
          indent: 1,
        }),
      ).toEqual([]);
    });

    it('should format emsp_contract_date with all fields', () => {
      const restrictions = {
        emsp_contract_date: {
          name: 'ContractX',
          from: '2024-01-01',
          to: '2024-12-31',
        },
      };
      expect(
        MappingPricesUtil.mapStationConnectorPriceElementsRestrictionsEmsp({
          restrictions,
          indent: 2,
        }),
      ).toEqual([
        '\t\t- **eMSP contract date**:',
        '\t\t\t- **Name**: ContractX%',
        '\t\t\t- **From**: 2024-01-01%',
        '\t\t\t- **To**: 2024-12-31%',
      ]);
    });

    it('should format emsp_contract_date with only name', () => {
      const restrictions = {
        emsp_contract_date: {
          name: 'ContractY',
        },
      };
      expect(
        MappingPricesUtil.mapStationConnectorPriceElementsRestrictionsEmsp({ restrictions }),
      ).toEqual(['- **eMSP contract date**:', '\t- **Name**: ContractY%']);
    });

    it('should format emsp_contract_date with only from', () => {
      const restrictions = {
        emsp_contract_date: {
          from: '2024-02-01',
        },
      };
      expect(
        MappingPricesUtil.mapStationConnectorPriceElementsRestrictionsEmsp({
          restrictions,
          indent: 1,
        }),
      ).toEqual(['\t- **eMSP contract date**:', '\t\t- **From**: 2024-02-01%']);
    });

    it('should format emsp_contract_date with only to', () => {
      const restrictions = {
        emsp_contract_date: {
          to: '2024-11-30',
        },
      };
      expect(
        MappingPricesUtil.mapStationConnectorPriceElementsRestrictionsEmsp({
          restrictions,
          indent: 2,
        }),
      ).toEqual(['\t\t- **eMSP contract date**:', '\t\t\t- **To**: 2024-11-30%']);
    });

    it('should handle emsp_contract_date with no fields', () => {
      const restrictions = {
        emsp_contract_date: {},
      };
      expect(
        MappingPricesUtil.mapStationConnectorPriceElementsRestrictionsEmsp({
          restrictions,
          indent: 0,
        }),
      ).toEqual([]);
    });
  });
});
