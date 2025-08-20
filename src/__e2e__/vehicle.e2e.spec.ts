import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { getMcpClient } from './client';

describe('Chargetrip MCP -> vehicles', () => {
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

  it('should return a list of 5 vehicles', async () => {
    expect(
      await client.callTool({
        name: 'vehicle_list',
        arguments: {
          size: 5,
        },
      }),
    ).toMatchSnapshot({}, 'vehicle_list');
  });

  it('should return all details for vehicle with id `646ca7235452611fc99432b0`', async () => {
    expect(
      await client.callTool({
        name: 'vehicle_by_id',
        arguments: {
          id: '646ca7235452611fc99432b0',
        },
      }),
    ).toMatchSnapshot({}, 'vehicle_by_id_646ca7235452611fc99432b0');
  });
});
