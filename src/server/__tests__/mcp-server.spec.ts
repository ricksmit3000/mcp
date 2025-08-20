import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { getMcpServer } from '../mcp-server';
import { registerTools } from '../tools';

jest.mock('../tools', () => ({ registerTools: jest.fn() }));

describe('getMcpServer', () => {
  it('should create an instance of McpServer with correct parameters', () => {
    const server = getMcpServer();

    expect(server).toBeInstanceOf(McpServer);
    expect(registerTools).toHaveBeenCalledWith(server);
  });
});
