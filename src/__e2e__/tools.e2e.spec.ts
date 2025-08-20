import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { getMcpClient } from './client';

describe('Chargetrip MCP -> tools', () => {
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

  it('should return the list of tools available for the MCP server', async () => {
    expect(await client.listTools()).toMatchSnapshot({}, 'tools-list');
  });
});
