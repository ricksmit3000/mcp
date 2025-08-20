import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { createRouteMutationQuery } from '../../../../constants';
import { FetchAndProcessUtil } from '../../../../utils';
import { registerCreateRoute } from '../create-route';

jest.mock('../../../../utils', () => ({
  FetchAndProcessUtil: {
    getItem: jest.fn(),
  },
}));
jest.mock('../../../../constants');

describe('registerCreateRoute', () => {
  let mockServer: jest.Mocked<McpServer>;
  let mockToolHandler: jest.MockedFunction<any>;

  beforeEach(() => {
    mockToolHandler = jest.fn();
    mockServer = {
      tool: mockToolHandler,
    } as any;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should register the create-route tool with correct name and description', () => {
    registerCreateRoute(mockServer);

    expect(mockToolHandler).toHaveBeenCalledWith(
      'create_route',
      [
        'Calculates a route based on the provided vehicle and route parameters.',
        'In order to use this tool, you need to provide at least the vehicle ID, origin and destination.',
        'Use the `vehicle_list` tool to search for the vehicle ID.',
        'In case you need to use operators, search them by using `operator_list` tool.',
      ].join(' '),
      expect.anything(),
      expect.any(Function),
    );
  });

  it('should handle get item errors', async () => {
    const spyOnFetchAndProcessUtilGetItem = jest
      .spyOn(FetchAndProcessUtil, 'getItem')
      .mockRejectedValue(new Error('API Error'));

    registerCreateRoute(mockServer);
    const handler = mockToolHandler.mock.calls[0][3];

    const validInput = {
      origin: { geometry: { coordinates: [13.4, 52.5] } },
      destination: { geometry: { coordinates: [11.6, 48.1] } },
      ev: { id: 'test-ev' },
    };

    await expect(async () => handler(validInput)).rejects.toThrow('API Error');
    expect(spyOnFetchAndProcessUtilGetItem).toHaveBeenCalledTimes(1);
  });

  it('should handle ap function errors', async () => {
    const spyOnFetchAndProcessUtilGetItem = jest
      .spyOn(FetchAndProcessUtil, 'getItem')
      // @ts-ignore: Ignoring type errors for testing purposes
      .mockReturnValue(null);

    registerCreateRoute(mockServer);
    const handler = mockToolHandler.mock.calls[0][3];

    await handler({ input: { id: 'input' } });
    expect(spyOnFetchAndProcessUtilGetItem).toHaveBeenCalledTimes(1);
    expect(spyOnFetchAndProcessUtilGetItem).toHaveBeenCalledWith({
      itemName: 'create route',
      query: createRouteMutationQuery,
      variables: { createRouteInput: { input: { id: 'input' } } },
      operationType: 'mutation',
      mapFunction: expect.any(Function),
    });

    const mapHandler = (FetchAndProcessUtil.getItem as jest.Mock).mock.calls[0][0].mapFunction;
    expect(mapHandler('routeId')).toEqual(
      `We started computing a new create route with ID "routeId". You should wait for the route to get computed using the \`wait_for_route\` tool.`,
    );
  });
});
