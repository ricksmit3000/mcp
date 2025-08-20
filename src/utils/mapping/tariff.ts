import {
  Maybe,
  OCPIDisplayText,
  OCPIPrice,
  OCPIPriceComponent,
  OCPITariff,
  OCPITariffElement,
  OCPITariffRestrictions,
} from '@chargetrip/types';
import { TextUtil } from '../text';
import { MappingUtil } from './util';

export class MappingTariffUtil {
  /**
   * @description Formats the station connector tariffs into a structured string array.
   *
   * @param {Maybe<Array<Maybe<OCPITariff>>>} tariffs - The list of tariffs associated with the station connector.
   * @param {number} indent - The number of tabs to indent the formatted string.
   * @returns {string[]} An array of strings representing the formatted station connector tariffs details.
   */
  public static mapTariffs({
    tariffs,
    indent = 0,
  }: {
    tariffs: Maybe<Array<Maybe<OCPITariff>>> | undefined;
    indent?: number;
  }) {
    if (!tariffs || tariffs.length === 0) {
      return [];
    }

    const indentTabs = '\t'.repeat(indent);
    const result: string[] = [`${indentTabs}- **Tariffs**:`];

    for (const tariff of tariffs) {
      if (!tariff) {
        continue;
      }

      result.push(
        `${indentTabs}\t- **ID**: ${tariff.id}`,
        ...(tariff.party_id ? [`${indentTabs}\t\t- **Party ID**: ${tariff.party_id}`] : []),
        ...(tariff.country_code
          ? [`${indentTabs}\t\t- **Country Code**: ${tariff.country_code}`]
          : []),
        ...(tariff.currency ? [`${indentTabs}\t\t- **Currency**: ${tariff.currency}`] : []),
        ...(tariff.type
          ? [`${indentTabs}\t\t- **Type**: ${TextUtil.replaceUnderscoreWithSpace(tariff.type)}`]
          : []),
        ...(tariff.last_updated
          ? [`${indentTabs}\t\t- **Last Updated**: ${tariff.last_updated}`]
          : []),
        ...(tariff.start_date_time
          ? [`${indentTabs}\t\t- **Start datetime**: ${tariff.start_date_time}`]
          : []),
        ...(tariff.end_date_time
          ? [`${indentTabs}\t\t- **End datetime**: ${tariff.end_date_time}`]
          : []),
        ...MappingTariffUtil.mapTariffPrice({
          title: 'Maximum price',
          price: tariff.max_price,
          intent: indent + 2,
        }),
        ...MappingTariffUtil.mapTariffPrice({
          title: 'Minimum price',
          price: tariff.min_price,
          intent: indent + 2,
        }),
        ...((tariff.tariff_alt_text || []).length > 0
          ? [
              `${indentTabs}\t\t- **Alt**: ${(tariff.tariff_alt_text as OCPIDisplayText[])
                .map(altText => altText?.text)
                .filter(Boolean)
                .join(', ')} ${tariff.tariff_alt_url || ''}`,
            ]
          : []),
        ...MappingUtil.mapEnergyMix({
          energyMix: tariff.energy_mix ?? undefined,
          indent: indent + 2,
        }),
        ...MappingTariffUtil.mapTariffElements({
          elements: tariff.elements,
          currency: tariff.currency ?? undefined,
          indent: indent + 2,
        }),
      );
    }

    return result;
  }

  /**
   * @description Formats the tariff price into a structured string array.
   *
   * @param {string} title - The title of the price component.
   * @param {Maybe<OCPIPrice>} price - The price object containing the price details.
   * @param {number} [intent=0] - The number of tabs to indent the formatted string.
   * @returns {string[]} An array of strings representing the formatted tariff price details.
   */
  public static mapTariffPrice({
    title,
    price,
    intent,
  }: {
    title: string;
    price: Maybe<OCPIPrice> | undefined;
    intent?: number;
  }): string[] {
    if (!price) {
      return [];
    }

    const indentTabs = '\t'.repeat(intent || 0);
    const result: string[] = [];
    if (price.excl_vat !== undefined && price.excl_vat !== null) {
      result.push(`${indentTabs}- **Excluding VAT**: ${price.excl_vat}`);
    }
    if (price.incl_vat !== undefined && price.incl_vat !== null) {
      result.push(`${indentTabs}- **Including VAT**: ${price.incl_vat}`);
    }
    if (result.length > 0) {
      result.unshift(`${indentTabs}- **${title}**:`);
    }

    return result;
  }

  /**
   * @description Formats the tariff element into a structured string array.
   *
   * @param {Maybe<Array<Maybe<OCPITariffElement>>>} elements - The list of tariff elements.
   * @param {string} currency - The currency of the tariff elements.
   * @param {number} indent - The number of tabs to indent the formatted string.
   * @returns {string[]} An array of strings representing the formatted tariff element details.
   */
  public static mapTariffElements({
    elements,
    currency,
    indent = 0,
  }: {
    elements: Maybe<Array<Maybe<OCPITariffElement>>> | undefined;
    currency: string | undefined;
    indent?: number;
  }) {
    if (!elements || elements.length === 0) {
      return [];
    }

    const indentTabs = '\t'.repeat(indent);
    const result: string[] = [`${indentTabs}- **Tariff Elements**:`];

    for (const element of elements) {
      if (!element) {
        continue;
      }

      result.push(
        ...((element.price_components || []).length > 0
          ? [
              `${indentTabs}\t- **Price Components**:`,
              ...(element.price_components as Array<Maybe<OCPIPriceComponent>>).map(
                component =>
                  `${indentTabs}\t\t- **${TextUtil.replaceUnderscoreWithSpace(component?.type || '')}**: ${component?.price} ${currency || ''} + ${component?.vat}% VAT (step size: ${component?.step_size})`,
              ),
            ]
          : []),
        ...(((element.restrictions as OCPITariffRestrictions[]) || []).length > 0
          ? [
              `${indentTabs}\t- **Restrictions**:`,
              ...(element.restrictions as OCPITariffRestrictions[]).map(restriction =>
                [
                  ...(restriction?.day_of_week
                    ? [`${indentTabs}\t\t- **Day of week**: ${restriction.day_of_week}`]
                    : []),
                  ...(restriction?.start_date
                    ? [`${indentTabs}\t\t- **Start date**: ${restriction.start_date}`]
                    : []),
                  ...(restriction?.start_time
                    ? [`${indentTabs}\t\t- **Start time**: ${restriction.start_time}`]
                    : []),
                  ...(restriction?.end_date
                    ? [`${indentTabs}\t\t- **End date**: ${restriction.end_date}`]
                    : []),
                  ...(restriction?.end_time
                    ? [`${indentTabs}\t\t- **End time**: ${restriction.end_time}`]
                    : []),
                  ...(restriction?.reservation
                    ? [`${indentTabs}\t\t- **Reservation**: ${restriction.reservation}`]
                    : []),
                  ...(restriction?.max_current
                    ? [`${indentTabs}\t\t- **Maximum current**: ${restriction.max_current} A`]
                    : []),
                  ...(restriction?.min_current
                    ? [`${indentTabs}\t\t- **Minimum current**: ${restriction.min_current} A`]
                    : []),
                  ...(restriction?.max_duration
                    ? [
                        `${indentTabs}\t\t- **Maximum duration**: ${restriction.max_duration} seconds`,
                      ]
                    : []),
                  ...(restriction?.min_duration
                    ? [
                        `${indentTabs}\t\t- **Minimum duration**: ${restriction.min_duration} seconds`,
                      ]
                    : []),
                  ...(restriction?.max_kwh
                    ? [`${indentTabs}\t\t- **Maximum kilowatt hour**: ${restriction.max_kwh} kWh`]
                    : []),
                  ...(restriction?.min_kwh
                    ? [`${indentTabs}\t\t- **Minimum kilowatt hour**: ${restriction.min_kwh} kWh`]
                    : []),
                  ...(restriction?.max_power
                    ? [`${indentTabs}\t\t- **Maximum power**: ${restriction.max_power} kW`]
                    : []),
                  ...(restriction?.min_power
                    ? [`${indentTabs}\t\t- **Minimum power**: ${restriction.min_power} kW`]
                    : []),
                ].join('\n'),
              ),
            ]
          : []),
      );
    }

    return result;
  }
}
