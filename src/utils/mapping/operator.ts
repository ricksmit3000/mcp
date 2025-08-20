import { Operator } from '@chargetrip/types';
import { MappingUtil } from './util';

export class MappingOperatorUtil {
  /**
   * @description Maps an operator DTO to a formatted string array.
   *
   * @param {Operator} operator - The operator to map.
   * @param {number} [indent=0] - The number of tabs to indent the output.
   * @returns {string[]} An array of strings representing the formatted operator details.
   */
  public static mapOperatorList({
    operator,
    indent = 0,
  }: {
    operator: Operator;
    indent?: number;
  }): string[] {
    const indentTabs = '\t'.repeat(indent);

    return [
      `${indentTabs}- **${operator.name}** (with operator ID: ${operator.id}) has the following details`,
      `${indentTabs}\t- **Name**: ${operator.name}`,
      `${indentTabs}\t- **Countries**: ${operator.countries?.join(', ') || 'Not specified'}`,
      `${indentTabs}\t- **Ranking Levels**:`,
      `${indentTabs}\t\t- **Low**: ${(operator.ranking_levels?.low || ['None']).join(', ')}`,
      `${indentTabs}\t\t- **Medium**: ${(operator.ranking_levels?.medium || ['None']).join(', ')}`,
      `${indentTabs}\t\t- **High**: ${[operator.ranking_levels?.high || 'None'].join(', ')}`,
      `${indentTabs}\t- **Excluded Countries**: ${(operator.excluded_countries || ['None']).join(', ')}`,
    ];
  }

  /**
   * @description Maps an operator DTO to a formatted string array with additional details.
   *
   * @param {Operator} operator - The operator DTO to map.
   * @param {number} [indent=0] - The number of tabs to indent the output.
   * @returns {string[]} An array of strings representing the formatted operator details with
   */
  public static mapOperator({
    operator,
    indent = 0,
  }: {
    operator: Operator;
    indent?: number;
  }): string[] {
    const indentTabs = '\t'.repeat(indent);

    return [
      `${indentTabs}**${operator.name}** (with operator ID: ${operator.id}) has the following details`,
      `${indentTabs}- **Name**: ${operator.name}`,
      ...(operator.logo?.url ? [`${indentTabs}- **Logo URL**: ${operator.logo.url}`] : []),
      ...(operator.logo?.thumbnail
        ? [`${indentTabs}- **Thumbnail URL**: ${operator.logo.thumbnail}`]
        : []),
      `${indentTabs}- **Countries**: ${operator.countries?.join(', ') || 'Not specified'}`,
      `${indentTabs}- **Ranking Levels**:`,
      `${indentTabs}\t- **Low**: ${(operator.ranking_levels?.low || ['None']).join(', ')}`,
      `${indentTabs}\t- **Medium**: ${(operator.ranking_levels?.medium || ['None']).join(', ')}`,
      `${indentTabs}\t- **High**: ${[operator.ranking_levels?.high || 'None'].join(', ')}`,
      `${indentTabs}- **Excluded Countries**: ${(operator.excluded_countries || ['None']).join(', ')}`,
      ...MappingUtil.mapContact({
        contact: operator.contact ?? undefined,
        website: operator.website ?? undefined,
        indent,
      }),
    ];
  }
}
