import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { getMcpClient } from './client';

describe('Chargetrip MCP -> route', () => {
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

  it('should return the ID of a new route which was requested', async () => {
    expect(
      await client.callTool({
        name: 'create_route',
        arguments: {
          vehicle: {
            id: '6063bb9da4db000aa404ae02',
            battery: {
              capacity: {
                value: 74,
                type: 'kilowatt_hour',
              },
              state_of_charge: {
                value: 100,
                type: 'percentage',
              },
              final_state_of_charge: {
                value: 0,
                type: 'kilowatt_hour',
              },
            },
            charging: {
              mode: 'ALWAYS_TO_MAX_CHARGE',
              minimum_power: 43,
              risk_margin: 10,
            },
            climate: true,
            cabin: {
              is_preconditioned: false,
              desired_temperature: {
                value: 20,
                type: 'Celsius',
              },
            },
          },
          origin: {
            type: 'Feature',
            geometry: {
              type: 'Point',
              coordinates: [14.4167, 50.0833],
            },
            properties: {
              location: {
                name: 'Prague, Czech',
              },
              vehicle: {
                occupants: 1,
                total_occupant_weight: {
                  value: 80,
                  type: 'kilogram',
                },
              },
            },
          },
          destination: {
            type: 'Feature',
            geometry: {
              type: 'Point',
              coordinates: [10, 53.55],
            },
            properties: {
              location: {
                name: 'Hamburg, Germany',
              },
            },
          },
          season: 'summer',
        },
      }),
    ).toMatchSnapshot({}, 'create_route');
  });

  it('should return all details for route with id `e4568f10-7da1-11f0-880d-28eb7d82c15b`', async () => {
    expect(
      await client.callTool({
        name: 'route_by_id',
        arguments: {
          id: 'e4568f10-7da1-11f0-880d-28eb7d82c15b',
        },
      }),
    ).toMatchSnapshot({}, 'route_by_id');
  });
});
