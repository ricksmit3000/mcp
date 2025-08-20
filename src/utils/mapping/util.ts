import {
  Address,
  ConnectorType,
  Contact,
  Maybe,
  OCPIEnergyMix,
  OCPIEnergySource,
  OCPIExceptionalPeriod,
  OCPIHours,
  OCPIImage,
  OCPIRegularHours,
} from '@chargetrip/types';

export class MappingUtil {
  /**
   * @description Maps a ConnectorType enum value to a human-readable string.
   *
   * @param {ConnectorType} connectorType The ConnectorType enum value to map.
   * @returns {string} A string representation of the ConnectorType.
   */
  public static mapConnectorType(connectorType: ConnectorType): string {
    switch (connectorType) {
      case ConnectorType.CHADEMO:
        return 'CHAdeMO';
      case ConnectorType.CHAOJI:
        return 'CHAOJI';
      case ConnectorType.DOMESTIC_A:
        return 'Standard/Domestic household, type "A", NEMA 1-15, 2 pins (DOMESTIC_A)';
      case ConnectorType.DOMESTIC_B:
        return 'Standard/Domestic household, type "B", NEMA 5-15, 3 pins (DOMESTIC_B)';
      case ConnectorType.DOMESTIC_C:
        return 'Standard/Domestic household, type "C", CEE 7/17, 2 pins (DOMESTIC_C)';
      case ConnectorType.DOMESTIC_D:
        return 'Standard/Domestic household, type "D", 3 pin (DOMESTIC_D)';
      case ConnectorType.DOMESTIC_E:
        return 'Standard/Domestic household, type "E", CEE 7/5 3 pins (DOMESTIC_E)';
      case ConnectorType.DOMESTIC_F:
        return 'Standard/Domestic household, type "F", CEE 7/4, Schuko, 3 pins (DOMESTIC_F)';
      case ConnectorType.DOMESTIC_G:
        return 'Standard/Domestic household, type "G", BS 1363, Commonwealth, 3 pins (DOMESTIC_G)';
      case ConnectorType.DOMESTIC_H:
        return 'Standard/Domestic household, type "H", SI-32, 3 pins (DOMESTIC_H)';
      case ConnectorType.DOMESTIC_I:
        return 'Standard/Domestic household, type "I", AS 3112, 3 pins (DOMESTIC_I)';
      case ConnectorType.DOMESTIC_J:
        return 'Standard/Domestic household, type "J", SEV 1011, 3 pins (DOMESTIC_J)';
      case ConnectorType.DOMESTIC_K:
        return 'Standard/Domestic household, type "K", DS 60884-2-D1, 3 pins (DOMESTIC_K)';
      case ConnectorType.DOMESTIC_L:
        return 'Standard/Domestic household, type "L", CEI 23-16-VII, 3 pins (DOMESTIC_L)';
      case ConnectorType.DOMESTIC_M:
        return 'Standard/Domestic household, type "M", BS 546, 3 pins (DOMESTIC_M)';
      case ConnectorType.DOMESTIC_N:
        return 'Standard/Domestic household, type "N", NBR 14136, 3 pins (DOMESTIC_N)';
      case ConnectorType.DOMESTIC_O:
        return 'Standard/Domestic household, type "O", TIS 166-2549, 3 pins (DOMESTIC_O)';
      case ConnectorType.GB_T:
        return 'Guobiao GB/T 20234.2 (GB_T)';
      case ConnectorType.IEC_60309_2_SINGLE_16:
        return 'IEC 60309-2 Industrial Connector single phase 16 amperes (usually blue) (IEC_60309_2_single_16)';
      case ConnectorType.IEC_60309_2_THREE_16:
        return 'IEC 60309-2 Industrial Connector three phases 16 amperes (usually red) (IEC_60309_2_three_16)';
      case ConnectorType.IEC_60309_2_THREE_32:
        return 'IEC 60309-2 Industrial Connector three phases 32 amperes (usually red) (IEC_60309_2_three_32)';
      case ConnectorType.IEC_60309_2_THREE_64:
        return 'IEC 60309-2 Industrial Connector three phases 64 amperes (usually red) (IEC_60309_2_three_64)';
      case ConnectorType.IEC_62196_T1:
        return 'IEC 62196 Type 1 "SAE J1772" (IEC_62196_T1)';
      case ConnectorType.IEC_62196_T1_COMBO:
        return 'Combo Type 1 based, DC CCS1 (IEC_62196_T1_COMBO)';
      case ConnectorType.IEC_62196_T2:
        return 'IEC 62196 Type 2 "Mennekes" (IEC_62196_T2)';
      case ConnectorType.IEC_62196_T2_COMBO:
        return 'Combo Type 2 based, DC CCS2 (IEC_62196_T2_COMBO)';
      case ConnectorType.IEC_62196_T3A:
        return 'IEC 62196 Type 3A (IEC_62196_T3A)';
      case ConnectorType.IEC_62196_T3C:
        return 'IEC 62196 Type 3C "Scame" (IEC_62196_T3C)';
      case ConnectorType.NEMA_5_20:
        return 'NEMA 5-20, 3 pins (NEMA_5_20)';
      case ConnectorType.NEMA_6_30:
        return 'NEMA 6-30, 3 pins (NEMA_6_30)';
      case ConnectorType.NEMA_6_50:
        return 'NEMA 6-50, 3 pins (NEMA_6_50)';
      case ConnectorType.NEMA_10_30:
        return 'NEMA 10-30, 3 pins (NEMA_10_30)';
      case ConnectorType.NEMA_10_50:
        return 'NEMA 10-50, 3 pins (NEMA_10_50)';
      case ConnectorType.NEMA_14_30:
        return 'NEMA 14-30, 3 pins, rating of 30 A (NEMA_14_30)';
      case ConnectorType.NEMA_14_50:
        return 'NEMA 14-50, 3 pins, rating of 50 A (NEMA_14_50)';
      case ConnectorType.PANTOGRAPH_BOTTOM_UP:
        return 'On-board Bottom-up-Pantograph typically for bus charging (PANTOGRAPH_BOTTOM_UP)';
      case ConnectorType.PANTOGRAPH_TOP_DOWN:
        return 'Off-board Top-down-Pantograph typically for bus charging (PANTOGRAPH_TOP_DOWN)';
      case ConnectorType.TESLA_R:
        return 'Tesla Connector "Roadster"-type (round, 4 pin) (TESLA_R)';
      case ConnectorType.TESLA_S:
        return 'Tesla Connector "Model-S"-type (oval, 5 pin). Mechanically compatible with SAE J3400 but uses CAN bus for communication instead of power line communication (TESLA_S)';
      default:
        return 'Unknown';
    }
  }

  /**
   * @description Maps the contact information of an contact to a formatted string array.
   *
   * @param {Contact} contact The contact information, used to provide additional details like website.
   * @param {string | undefined} website The website URL of the contact, if available.
   * @param {number} indent The indentation level for formatting the output.
   * @returns {string[]} An array of strings formatted with the contact details.
   */
  public static mapContact({
    contact,
    website = undefined,
    indent = 0,
  }: {
    contact: Contact | undefined;
    website?: string | undefined;
    indent?: number;
  }): string[] {
    if (!contact && !website) {
      return [];
    }

    const indentTabs = '\t'.repeat(indent);

    const result: string[] = [];
    if (contact?.email) {
      result.push(`${indentTabs}\t- **Email**: ${contact.email}`);
    }
    if (contact?.phone) {
      result.push(`${indentTabs}\t- **Phone**: ${contact.phone}`);
    }
    if (contact?.website || website) {
      result.push(`${indentTabs}\t- **Website**: ${contact?.website || website}`);
    }
    if (contact?.facebook) {
      result.push(`${indentTabs}\t- **Facebook**: ${contact.facebook}`);
    }
    if (contact?.twitter) {
      result.push(`${indentTabs}\t- **Twitter**: ${contact.twitter}`);
    }

    if (result.length > 0) {
      result.unshift(`${indentTabs}- **Contact**:`);
    }

    return result;
  }

  /**
   * @description Maps an address to a formatted string array for display.
   *
   * @param {Address} address The address to map.
   * @param {number} indent The indentation level for formatting the output.
   * @returns {string[]} An array of strings formatted with the address details.
   */
  public static mapAddress({
    address,
    indent = 0,
  }: {
    address: Address | undefined;
    indent?: number;
  }): string[] {
    if (!address) {
      return [];
    }

    const indentTabs = '\t'.repeat(indent);
    const result: string[] = [];

    if (address.continent) {
      result.push(`${indentTabs}\t- **Continent**: ${address.continent}`);
    }
    if (address.country) {
      result.push(`${indentTabs}\t- **Country**: ${address.country}`);
    }
    if (address.county) {
      result.push(`${indentTabs}\t- **County**: ${address.county}`);
    }
    if (address.state_province) {
      result.push(`${indentTabs}\t- **State**: ${address.state_province}`);
    }
    if (address.city) {
      result.push(`${indentTabs}\t- **City**: ${address.city}`);
    }
    if (address.street) {
      result.push(`${indentTabs}\t- **Street**: ${address.street}`);
    }
    if (address.number) {
      result.push(`${indentTabs}\t- **Number of street**: ${address.number}`);
    }
    if (address.postal_code) {
      result.push(`${indentTabs}\t- **Postal code**: ${address.postal_code}`);
    }

    if (result.length > 0) {
      result.unshift(`${indentTabs}- **Address**:`);
    }

    return result;
  }

  /**
   * @description Get information about the Energy mix
   *
   * @param {IEnergyMix} energy_mix Optional energy mix data
   * @param {number} indent - The number of tabs to indent the formatted string.
   * @returns {string[]} An array of strings representing the formatted energy mix details.
   */
  public static mapEnergyMix({
    energyMix,
    indent = 0,
  }: {
    energyMix?: OCPIEnergyMix | undefined;
    indent?: number;
  }): string[] {
    if (!energyMix) {
      return [];
    }

    const indentTabs = '\t'.repeat(indent);
    const result: string[] = [];
    if (energyMix?.energy_product_name) {
      result.push(`${indentTabs}\t- **Name**: ${energyMix?.energy_product_name}`);
    }
    if ((energyMix?.energy_sources || []).length > 0) {
      result.push(`${indentTabs}\t- **Energy Sources**:`);
      for (const source of energyMix.energy_sources as Array<Maybe<OCPIEnergySource>>) {
        result.push(`${indentTabs}\t\t- ${source?.percentage}% ${source?.source}`);
      }
    }
    if (energyMix?.is_green_energy !== undefined && energyMix?.is_green_energy !== null) {
      result.push(
        `${indentTabs}\t- **Is Green Energy**: ${energyMix?.is_green_energy ? 'Yes' : 'No'}`,
      );
    }
    if (result.length > 0) {
      result.unshift(`${indentTabs}- **Energy Mix**:`);
    }

    return result;
  }

  /**
   * @description Formats the images into a structured string array.
   *
   * @param {Maybe<Array<Maybe<OCPIImage>>>} images - The list of images associated with the station.
   * @param {number} indent - The number of tabs to indent the formatted string.
   * @returns {string[]} An array of strings representing the formatted images details.
   */
  public static mapImages({
    images,
    indent = 0,
  }: {
    images: Maybe<Array<Maybe<OCPIImage>>> | undefined;
    indent?: number;
  }): string[] {
    if (!images || images.length === 0) {
      return [];
    }

    const indentTabs = '\t'.repeat(indent); // Assuming indent is always 0 for this method

    // This method is not implemented in the provided code, but it can be added if needed.
    return [
      //
      `${indentTabs}- **Images**:`,
      ...images.map(
        image =>
          `${indentTabs}\t- [${image?.type}](${image?.url}) (${image?.width}x${image?.height})`,
      ),
    ];
  }

  /**
   * @description Convert from weekday index into a weekday name
   *
   * @param {number} weekday The index of the weekday
   * @returns {string} The name of the day
   */
  public static mapWeekday(weekday?: number | undefined): string {
    const dayMapping = [
      //
      '',
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
      'Sunday',
    ];
    if (!weekday || weekday < 0 || weekday > 7) {
      weekday = 0;
    }

    return dayMapping[weekday];
  }

  /**
   * @description Formats the opening times into a structured string array.
   *
   * @param {IHours} openingTimes - The opening times of the station.
   * @param {number} indent - The number of tabs to indent the formatted string.
   * @returns {string[]} An array of strings representing the formatted opening times details.
   */
  public static mapOpeningTimes({
    openingTimes,
    indent = 0,
  }: {
    openingTimes?: Maybe<OCPIHours> | undefined;
    indent?: number;
  }): string[] {
    if (!openingTimes) {
      return [];
    }

    const indentTabs = '\t'.repeat(indent);
    const result: string[] = [
      //
      `${indentTabs}- **Opening Times**:`,
      `${indentTabs}\t- **24/7**: ${openingTimes?.twentyfourseven ? 'Yes' : 'No'}`,
    ];
    if ((openingTimes.regular_hours || []).length > 0) {
      result.push(`${indentTabs}\t- **Regular hours**:`);
      result.push(
        ...(openingTimes.regular_hours as Array<Maybe<OCPIRegularHours>>).map(
          hours =>
            `${indentTabs}\t\t- **${MappingUtil.mapWeekday(hours?.weekday ?? 0)}**: ${hours?.period_begin ?? ''} - ${hours?.period_end ?? ''}`,
        ),
      );
    }

    if ((openingTimes.exceptional_openings ?? []).length > 0) {
      result.push(
        `${indentTabs}\t- **Exceptional openings**:`,
        ...(openingTimes.exceptional_openings as Array<Maybe<OCPIExceptionalPeriod>>).map(
          exceptional =>
            `${indentTabs}\t\t- ${exceptional?.period_begin ?? ''} - ${exceptional?.period_end ?? ''}`,
        ),
      );
    }
    if ((openingTimes.exceptional_closings || []).length > 0) {
      result.push(
        `${indentTabs}\t- **Exceptional closings**:`,
        ...(openingTimes.exceptional_closings as Array<Maybe<OCPIExceptionalPeriod>>).map(
          exceptional =>
            `${indentTabs}\t\t- ${exceptional?.period_begin ?? ''} - ${exceptional?.period_end ?? ''}`,
        ),
      );
    }

    return result;
  }
}
