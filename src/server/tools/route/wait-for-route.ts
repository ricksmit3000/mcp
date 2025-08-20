import { RouteStatus } from '@chargetrip/types';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import z from 'zod';
import { waitForRouteSubscriptionQuery } from '../../../constants';
import { FetchAndProcessUtil } from '../../../utils';

export function registerWaitForRoute(server: McpServer): void {
  server.tool(
    'wait_for_route',
    'Waiting for a route to be computed.',
    {
      id: z
        .string()
        .describe(
          'The unique identifier of the route to wait for. This is required. In order to get the route ID, use the `create_route` tool.',
        ),
    },
    async (input): Promise<CallToolResult> => {
      const variables = {
        id: input.id,
      };

      return FetchAndProcessUtil.getItemFromSubscription<{ route: { status: RouteStatus } }>({
        itemName: 'wait for route',
        query: waitForRouteSubscriptionQuery,
        variables,
        subscribeFunction: data => {
          const status = data.route?.status || RouteStatus.PENDING;

          switch (status) {
            case RouteStatus.DONE: {
              return true;
            }
            case RouteStatus.ERROR:
            case RouteStatus.NOT_FOUND: {
              throw new Error(`Route with ID "${input.id}" not found or an error occurred.`);
            }
            case RouteStatus.PENDING:
            case RouteStatus.PROCESSING: {
              // Still waiting, we should not resolve yet
            }
          }

          return false;
        },
        mapFunction: () =>
          `The route with ID **${input.id}** has been successfully computed. Now you can use the \`route_by_id\` tool to retrieve the route details.`,
      });
    },
  );
}
