import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { getMcpClient } from './client';

describe('Chargetrip MCP -> operators', () => {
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

  it('should return a list of 10 operators', async () => {
    expect(
      await client.callTool({
        name: 'operator_list',
        arguments: {
          size: 10,
        },
      }),
    ).toMatchSnapshot({}, 'operator_list');
  });

  it('should return all details for operator with id `5e9a78a0bf761c224116c535`', async () => {
    expect(
      await client.callTool({
        name: 'operator_by_id',
        arguments: {
          id: '5e9a78a0bf761c224116c535',
        },
      }),
    ).toMatchSnapshot({}, 'operator_by_id');
  });
});
