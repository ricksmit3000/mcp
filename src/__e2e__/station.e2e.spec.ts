import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { getMcpClient } from './client';

describe('Chargetrip MCP -> stations', () => {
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

  it('should return a list of stations around Amsterdam', async () => {
    expect(
      await client.callTool({
        name: 'station_around',
        arguments: {
          filter: {
            distance: 1000,
            location: { type: 'Point', coordinates: [4.8924534, 52.3730796] },
          },
        },
      }),
    ).toMatchSnapshot({}, 'station_around');
  });

  it('should return a list of 10 stations', async () => {
    expect(
      await client.callTool({
        name: 'station_list',
        arguments: {
          size: 10,
        },
      }),
    ).toMatchSnapshot({}, 'station_list');
  });

  it('should return all details for station with id `63ea293ba4951b7f605791eb`', async () => {
    expect(
      await client.callTool({
        name: 'station_by_id',
        arguments: {
          id: '63ea293ba4951b7f605791eb',
        },
      }),
    ).toMatchSnapshot({}, 'station_by_id');
  });
});
