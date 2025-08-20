import { Operator } from '@chargetrip/types';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import z from 'zod';
import { operatorListQuery } from '../../../constants';
import { FetchAndProcessUtil, MappingOperatorUtil } from '../../../utils';
import { CountryCodeAlpha2EnumZod, PageZod, SizeZod } from '../../../zod-schemas';

export function registerOperatorList(server: McpServer): void {
  server.tool(
    'operator_list',
    'Retrieves a list of charging station operators (charge point operator or CPO) from the Chargetrip API.',
    {
      search: z.string().optional().describe('Search term for charging station operator names.'),
      page: PageZod,
      size: SizeZod,
      filter: z
        .object({
          countries: z
            .array(CountryCodeAlpha2EnumZod)
            .optional()
            .describe(
              'Filter by countries (e.g., ["DE", "US"] will select all operators in Germany and the United States).',
            ),
          ranking_levels: z
            .object({
              low: z
                .array(CountryCodeAlpha2EnumZod)
                .optional()
                .describe('Filter by low ranking levels.'),
              medium: z
                .array(CountryCodeAlpha2EnumZod)
                .optional()
                .describe('Filter by medium ranking levels.'),
              high: z
                .array(CountryCodeAlpha2EnumZod)
                .optional()
                .describe('Filter by high ranking levels.'),
            })
            .optional()
            .describe('Filter by preferred ranking levels.'),
          excluded_countries: z
            .array(CountryCodeAlpha2EnumZod)
            .optional()
            .describe('Filter by excluded operators countries.'),
        })
        .optional()
        .describe('Optional filter information.'),
    },
    async (input): Promise<CallToolResult> => {
      const variables = {
        size: input.size,
        page: input.page,
        search: input.search,
        filter: input.filter,
      };

      return FetchAndProcessUtil.getList<Operator>({
        query: operatorListQuery,
        variables,
        mapFunction: operator => MappingOperatorUtil.mapOperatorList({ operator }).join('\n'),
      });
    },
  );
}
