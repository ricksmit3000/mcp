import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerTools } from './tools';

export function getMcpServer(): McpServer {
  const server = new McpServer({
    name: 'chargetrip-mcp',
    version: '0.1.0',
    capabilities: {
      tools: {},
    },
  });

  registerTools(server);

  return server;
}
