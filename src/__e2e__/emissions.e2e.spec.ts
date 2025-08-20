import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { getMcpClient } from './client';

describe('Chargetrip MCP -> emissions', () => {
  let transport: StdioClientTransport;
  let client: Client;

  beforeAll(async () => {
    const mcp = await getMcpClient();
    client = mcp.client;
    transport = mcp.transport;
  });

  afterAll(async () => {
    await client.close();
    await transport.close();
  });

  it('should return all emissions data for route with id `e4568f10-7da1-11f0-880d-28eb7d82c15b` and details id `e5918010-7da1-11f0-9504-6371214e66f0`', async () => {
    expect(
      await client.callTool({
        name: 'emission_by_route_id',
        arguments: {
          routeId: 'e4568f10-7da1-11f0-880d-28eb7d82c15b',
          routeDetailsId: 'e5918010-7da1-11f0-9504-6371214e66f0',
        },
      }),
    ).toMatchSnapshot({}, 'emission_by_route_id');
  });
});
