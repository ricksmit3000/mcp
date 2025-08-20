import {
  ConnectorPrice,
  ConnectorPriceElement,
  ConnectorPriceElementRestrictions,
} from '@chargetrip/types';
import { TextUtil } from '../text';

export class MappingPricesUtil {
  /**
   * @description Formats the station prices into a structured string array.
   *
   * @param {ConnectorPrice[]} prices - The list of prices associated with the station.
   * @param {number} indent - The number of tabs to indent the formatted string.
   * @returns {string[]} An array of strings representing the formatted station prices details.
   */
  public static mapStationPrices({
    prices,
    indent,
  }: {
    prices?: ConnectorPrice[] | undefined;
    indent: number;
  }): string[] {
    if (!prices || prices.length === 0) {
      return [];
    }

    const indentTabs = '\t'.repeat(indent);
    const result: string[] = [`${indentTabs}- **Prices**:`];

    for (const price of prices) {
      const priceResult: string[] = [];
      if (price.partner) {
        priceResult.push(`${indentTabs}\t- **Partner**: ${price.partner}`);
      }
      if (price.partner_id) {
        priceResult.push(`${indentTabs}\t\t- **Partner ID**: ${price.partner_id}`);
      }
      const priceProductResult: string[] = [];
      if (price.product.name) {
        priceProductResult.push(`${indentTabs}\t\t\t- **Name**: ${price.product.name}`);
      }
      priceProductResult.push(`${indentTabs}\t\t\t- **Type**: ${price.product.type}`);
      if (price.product.description) {
        priceProductResult.push(
          `${indentTabs}\t\t\t- **Description**: ${price.product.description}`,
        );
      }
      priceProductResult.push(`${indentTabs}\t\t\t- **Currency**: ${price.product.currency}`);
      priceProductResult.push(
        `${indentTabs}\t\t\t- **Subscription type**: ${TextUtil.replaceUnderscoreWithSpace(price.product.subscription_type)}`,
      );
      priceProductResult.push(
        `${indentTabs}\t\t\t- **Subscription fee excluding VAT**: ${price.product.subscription_fee_excl_vat}`,
      );
      priceResult.push(`${indentTabs}\t\t- **Product**:`);
      priceResult.push(...priceProductResult);

      if (price.last_updated) {
        priceResult.push(`${indentTabs}\t\t- **Last updated**: ${price.last_updated}`);
      }

      priceResult.push(
        ...MappingPricesUtil.mapStationConnectorPriceElements({
          elements: price.elements,
          currency: price.product?.currency,
          indent: indent + 2,
        }),
      );

      result.push(...priceResult);
    }

    return result;
  }

  /**
   * @description Formats the connector price element into a structured string array.
   *
   * @param {ConnectorPriceElement[]} elements - The list of connector price elements.
   * @param {string} currency - The currency of the prices.
   * @param {number} indent - The number of tabs to indent the formatted string.
   * @returns {string[]} An array of strings representing the formatted connector price element details.
   */
  public static mapStationConnectorPriceElements({
    elements,
    currency,
    indent = 0,
  }: {
    elements: ConnectorPriceElement[] | undefined;
    currency: string | undefined;
    indent?: number;
  }): string[] {
    if (!elements || elements.length === 0) {
      return [];
    }

    const indentTabs = '\t'.repeat(indent);
    const result: string[] = [];

    for (const element of elements) {
      const elementResult: string[] = [];
      if (element.components.length > 0) {
        elementResult.push(`${indentTabs}\t- **Components**:`);
        for (const component of element.components) {
          elementResult.push(
            `${indentTabs}\t\t- **${TextUtil.replaceUnderscoreWithSpace(component.type)}**: ${component.price_excl_vat} ${currency || ''} + ${component.vat}% VAT (step size: ${component.step_size})`,
          );
        }
      }

      if (element.restrictions) {
        elementResult.push(
          ...MappingPricesUtil.mapStationConnectorPriceElementsRestrictions({
            restrictions: element.restrictions,
            indent: indent + 1,
          }),
        );
      }

      if (elementResult.length > 0) {
        result.push(...elementResult);
      }
    }

    if (result.length > 0) {
      result.unshift(`${indentTabs}- **Elements**:`);
    }

    return result;
  }

  /**
   * @description Maps the restrictions of a connector price element to a formatted string array.
   *
   * @param {ConnectorPriceElementRestrictions} restrictions - The restrictions to map.
   * @param {number} [indent=0] - The number of tabs to indent the output.
   * @returns {string[]} An array of strings representing the formatted restrictions details.
   */
  public static mapStationConnectorPriceElementsRestrictions({
    restrictions,
    indent = 0,
  }: {
    restrictions: ConnectorPriceElementRestrictions | undefined;
    indent?: number;
  }): string[] {
    if (!restrictions) {
      return [];
    }

    const indentTabs = '\t'.repeat(indent);
    const result: string[] = [];
    if ((restrictions?.day_of_week ?? []).length > 0) {
      result.push(
        `${indentTabs}\t- **Day of week**: ${(restrictions.day_of_week as string[]).join(', ')}`,
      );
    }
    if (restrictions?.start_date) {
      result.push(`${indentTabs}\t- **Start date**: ${restrictions.start_date}`);
    }
    if (restrictions?.start_time) {
      result.push(`${indentTabs}\t- **Start time**: ${restrictions.start_time}`);
    }
    if (restrictions?.end_date) {
      result.push(`${indentTabs}\t- **End date**: ${restrictions.end_date}`);
    }
    if (restrictions?.end_time) {
      result.push(`${indentTabs}\t- **End time**: ${restrictions.end_time}`);
    }
    if (restrictions?.reservation) {
      result.push(`${indentTabs}\t- **Reservation**: ${restrictions.reservation}`);
    }
    if (restrictions?.maximum_current) {
      result.push(`${indentTabs}\t- **Maximum current**: ${restrictions.maximum_current} A`);
    }
    if (restrictions?.minimum_current) {
      result.push(`${indentTabs}\t- **Minimum current**: ${restrictions.minimum_current} A`);
    }
    if (restrictions?.maximum_duration) {
      result.push(
        `${indentTabs}\t- **Maximum duration**: ${restrictions.maximum_duration} seconds`,
      );
    }
    if (restrictions?.minimum_duration) {
      result.push(
        `${indentTabs}\t- **Minimum duration**: ${restrictions.minimum_duration} seconds`,
      );
    }
    if (restrictions?.maximum_kwh) {
      result.push(`${indentTabs}\t- **Maximum kilowatt hour**: ${restrictions.maximum_kwh} kWh`);
    }
    if (restrictions?.minimum_kwh) {
      result.push(`${indentTabs}\t- **Minimum kilowatt hour**: ${restrictions.minimum_kwh} kWh`);
    }
    if (restrictions?.maximum_power) {
      result.push(`${indentTabs}\t- **Maximum power**: ${restrictions.maximum_power} kW`);
    }
    if (restrictions?.minimum_power) {
      result.push(`${indentTabs}\t- **Minimum power**: ${restrictions.minimum_power} kW`);
    }
    if (restrictions?.maximum_price) {
      result.push(`${indentTabs}\t- **Maximum price**: ${restrictions.maximum_price}`);
    }
    if (restrictions?.minimum_price) {
      result.push(`${indentTabs}\t- **Minimum price**: ${restrictions.minimum_price}`);
    }

    result.push(
      ...MappingPricesUtil.mapStationConnectorPriceElementsRestrictionsOverstayBattery({
        restrictions,
        indent: indent + 1,
      }),
    );
    result.push(
      ...MappingPricesUtil.mapStationConnectorPriceElementsRestrictionsOverstayDuration({
        restrictions,
        indent: indent + 1,
      }),
    );
    result.push(
      ...MappingPricesUtil.mapStationConnectorPriceElementsRestrictionsEmsp({
        restrictions,
        indent: indent + 1,
      }),
    );

    if (result.length > 0) {
      result.unshift(`${indentTabs}- **Restrictions**:`);
    }

    return result;
  }

  /**
   * @description Maps the restrictions of a connector price element for overstay battery percentage.
   *
   * @param {ConnectorPriceElementRestrictions} restrictions - The restrictions to map.
   * @param {number} [indent=0] - The number of tabs to indent the output.
   * @returns {string[]} An array of strings representing the formatted overstay battery percentage restrictions.
   */
  public static mapStationConnectorPriceElementsRestrictionsOverstayBattery({
    restrictions,
    indent = 0,
  }: {
    restrictions: ConnectorPriceElementRestrictions | undefined;
    indent?: number;
  }): string[] {
    if (!restrictions) {
      return [];
    }

    const indentTabs = '\t'.repeat(indent);
    const result: string[] = [];

    if (restrictions.overstay_battery_percentage?.unit) {
      result.push(`${indentTabs}\t- **Unit**: ${restrictions.overstay_battery_percentage.unit}`);
    }
    if (restrictions.overstay_battery_percentage?.maximum) {
      result.push(
        `${indentTabs}\t- **Maximum**: ${restrictions.overstay_battery_percentage.maximum}`,
      );
    }
    if (restrictions.overstay_battery_percentage?.minimum) {
      result.push(
        `${indentTabs}\t- **Minimum**: ${restrictions.overstay_battery_percentage.minimum}`,
      );
    }

    if (result.length > 0) {
      result.unshift(`${indentTabs}- **Overstay battery percentage**:`);
    }

    return result;
  }

  /**
   * @description Maps the restrictions of a connector price element for overstay duration.
   *
   * @param {ConnectorPriceElementRestrictions} restrictions - The restrictions to map.
   * @param {number} [indent=0] - The number of tabs to indent the output.
   * @returns {string[]} An array of strings representing the formatted overstay duration restrictions.
   */
  public static mapStationConnectorPriceElementsRestrictionsOverstayDuration({
    restrictions,
    indent = 0,
  }: {
    restrictions: ConnectorPriceElementRestrictions | undefined;
    indent?: number;
  }): string[] {
    if (!restrictions) {
      return [];
    }

    const indentTabs = '\t'.repeat(indent);
    const result: string[] = [];
    if (restrictions.overstay_time?.unit) {
      result.push(`${indentTabs}\t- **Unit**: ${restrictions.overstay_time.unit}`);
    }
    if (restrictions.overstay_time?.maximum) {
      result.push(`${indentTabs}\t- **Maximum**: ${restrictions.overstay_time.maximum}`);
    }
    if (restrictions.overstay_time?.minimum) {
      result.push(`${indentTabs}\t- **Minimum**: ${restrictions.overstay_time.minimum}`);
    }

    if (result.length > 0) {
      result.unshift(`${indentTabs}- **Overstay duration**:`);
    }

    return result;
  }

  /**
   * @description Maps the restrictions of a connector price element for eMSP contract date.
   *
   * @param {ConnectorPriceElementRestrictions} restrictions - The restrictions to map.
   * @param {number} [indent=0] - The number of tabs to indent the output.
   * @returns {string[]} An array of strings representing the formatted eMSP contract date restrictions.
   */
  public static mapStationConnectorPriceElementsRestrictionsEmsp({
    restrictions,
    indent = 0,
  }: {
    restrictions: ConnectorPriceElementRestrictions | undefined;
    indent?: number;
  }): string[] {
    if (!restrictions) {
      return [];
    }

    const indentTabs = '\t'.repeat(indent);
    const result: string[] = [];

    if (restrictions.emsp_contract_date?.name) {
      result.push(`${indentTabs}\t- **Name**: ${restrictions.emsp_contract_date.name}%`);
    }
    if (restrictions.emsp_contract_date?.from) {
      result.push(`${indentTabs}\t- **From**: ${restrictions.emsp_contract_date.from}%`);
    }
    if (restrictions.emsp_contract_date?.to) {
      result.push(`${indentTabs}\t- **To**: ${restrictions.emsp_contract_date.to}%`);
    }

    if (result.length > 0) {
      result.unshift(`${indentTabs}- **eMSP contract date**:`);
    }

    return result;
  }
}
