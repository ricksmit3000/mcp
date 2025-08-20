import { RouteStatus } from '@chargetrip/types';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { waitForRouteSubscriptionQuery } from '../../../../constants';
import { FetchAndProcessUtil } from '../../../../utils';
import { registerWaitForRoute } from '../wait-for-route';

jest.mock('../../../../utils', () => ({
  FetchAndProcessUtil: {
    getItemFromSubscription: jest.fn(),
  },
}));

describe('registerWaitForRoute', () => {
  let mockServer: jest.Mocked<McpServer>;
  let toolHandler: (input: { id: string }) => Promise<CallToolResult>;

  beforeEach(() => {
    mockServer = {
      tool: jest.fn(),
    } as any;

    registerWaitForRoute(mockServer);

    // Extract the tool handler from the mock call
    toolHandler = (mockServer.tool as jest.Mock).mock.calls[0][3];
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should register the wait_for_route tool with correct parameters', () => {
    expect(mockServer.tool).toHaveBeenCalledWith(
      'wait_for_route',
      'Waiting for a route to be computed.',
      expect.objectContaining({
        id: expect.any(Object),
      }),
      expect.any(Function),
    );
  });

  it('should call FetchAndProcessUtil.getItemFromSubscription with correct parameters', async () => {
    const mockResult = { content: [{ type: 'text', text: 'Success' }] };
    (FetchAndProcessUtil.getItemFromSubscription as jest.Mock).mockResolvedValue(mockResult);

    const input = { id: 'test-route-id' };
    await toolHandler(input);

    expect(FetchAndProcessUtil.getItemFromSubscription).toHaveBeenCalledWith({
      itemName: 'wait for route',
      query: waitForRouteSubscriptionQuery,
      variables: { id: 'test-route-id' },
      subscribeFunction: expect.any(Function),
      mapFunction: expect.any(Function),
    });
  });

  describe('subscribeFunction', () => {
    let subscribeFunction: (data: { route: { status: RouteStatus } }) => boolean;

    beforeEach(async () => {
      (FetchAndProcessUtil.getItemFromSubscription as jest.Mock).mockResolvedValue({});
      await toolHandler({ id: 'test-id' });
      subscribeFunction = (FetchAndProcessUtil.getItemFromSubscription as jest.Mock).mock
        .calls[0][0].subscribeFunction;
    });

    it('should return true when route status is DONE', () => {
      const data = { route: { status: RouteStatus.DONE } };
      expect(subscribeFunction(data)).toBe(true);
    });

    it('should throw error when route status is ERROR', () => {
      const data = { route: { status: RouteStatus.ERROR } };
      expect(() => subscribeFunction(data)).toThrow(
        'Route with ID "test-id" not found or an error occurred.',
      );
    });

    it('should throw error when route status is NOT_FOUND', () => {
      const data = { route: { status: RouteStatus.NOT_FOUND } };
      expect(() => subscribeFunction(data)).toThrow(
        'Route with ID "test-id" not found or an error occurred.',
      );
    });

    it('should return false when route status is PENDING', () => {
      const data = { route: { status: RouteStatus.PENDING } };
      expect(subscribeFunction(data)).toBe(false);
    });

    it('should return false when route status is PROCESSING', () => {
      const data = { route: { status: RouteStatus.PROCESSING } };
      expect(subscribeFunction(data)).toBe(false);
    });

    it('should default to PENDING when route status is undefined', () => {
      const data = { route: { status: undefined as any } };
      expect(subscribeFunction(data)).toBe(false);
    });

    it('should default to PENDING when route is undefined', () => {
      const data = { route: undefined as any };
      expect(subscribeFunction(data)).toBe(false);
    });
  });

  describe('mapFunction', () => {
    it('should return correct success message', async () => {
      (FetchAndProcessUtil.getItemFromSubscription as jest.Mock).mockResolvedValue({});
      await toolHandler({ id: 'test-route-id' });

      const mapFunction = (FetchAndProcessUtil.getItemFromSubscription as jest.Mock).mock
        .calls[0][0].mapFunction;
      const result = mapFunction();

      expect(result).toBe(
        'The route with ID **test-route-id** has been successfully computed. Now you can use the `route_by_id` tool to retrieve the route details.',
      );
    });
  });

  it('should return the result from FetchAndProcessUtil.getItemFromSubscription', async () => {
    const mockResult = { content: [{ type: 'text', text: 'Route computed successfully' }] };
    (FetchAndProcessUtil.getItemFromSubscription as jest.Mock).mockResolvedValue(mockResult);

    const result = await toolHandler({ id: 'test-route-id' });

    expect(result).toEqual(mockResult);
  });
});
