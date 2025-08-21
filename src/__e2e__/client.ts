import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

/**
 * @description Setting up the MCP client and transport for the E2E tests
 */
export async function getMcpClient() {
  const mcpIndexFile = process.cwd() + '/dist/index.js';
  console.log(`CWD: ${process.cwd()}`);
  console.log(`Using MCP index file: ${mcpIndexFile}`);

  const env: Record<string, string> = {
    CLIENT_ID: process.env.CLIENT_ID!,
    APP_ID: process.env.APP_ID!,
    // Forcing the GraphQL client to use WireMock
    GRAPHQL_ENDPOINT: 'http://localhost:8800/graphql',
    GRAPHQL_WS_ENDPOINT: 'ws://localhost:8800/subscription',
  };
  if (process.env.APP_IDENTIFIER) {
    env.APP_IDENTIFIER = process.env.APP_IDENTIFIER!;
  }
  if (process.env.APP_FINGERPRINT) {
    env.APP_FINGERPRINT = process.env.APP_FINGERPRINT!;
  }

  console.log(JSON.stringify(env, null, 2));

  const transport = new StdioClientTransport({
    command: 'node',
    args: [mcpIndexFile],
    env,
    cwd: process.cwd(),
  });
  const client = new Client({
    name: 'e2e-test-client',
    version: '1.0.0',
    title: 'E2E Test Client',
  });

  await client.connect(transport);

  return { client, transport };
}
