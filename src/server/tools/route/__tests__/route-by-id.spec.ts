import { DistanceUnit, StateOfChargeUnit, TemperatureUnit, WeightUnit } from '@chargetrip/types';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { routeByIdQuery } from '../../../../constants';
import { FetchAndProcessUtil, MappingRouteUtil } from '../../../../utils';
import { registerRouteById } from '../route-by-id';

jest.mock('../../../../utils');
jest.mock('../../../../constants');

const mockFetchAndProcessUtil = FetchAndProcessUtil as jest.Mocked<typeof FetchAndProcessUtil>;
const mockMappingRouteUtil = MappingRouteUtil as jest.Mocked<typeof MappingRouteUtil>;

describe('registerRouteById', () => {
  let mockServer: jest.Mocked<McpServer>;
  let toolHandler: (input: any) => Promise<CallToolResult>;

  beforeEach(() => {
    mockServer = {
      tool: jest.fn(),
    } as any;

    registerRouteById(mockServer);
    toolHandler = (mockServer.tool as jest.Mock).mock.calls[0][3];
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should register the route_by_id tool with correct parameters', () => {
    expect(mockServer.tool).toHaveBeenCalledWith(
      'route_by_id',
      'Retrieves a route by the ID from the Chargetrip API.',
      expect.objectContaining({
        id: expect.any(Object),
        units: expect.any(Object),
      }),
      expect.any(Function),
    );
  });

  it('should use metric units by default', async () => {
    const mockResult = { success: true };
    // @ts-ignore: Ignoring type errors for testing purposes
    mockFetchAndProcessUtil.getItem.mockResolvedValue(mockResult);
    mockMappingRouteUtil.mapRoute.mockReturnValue(['test route']);

    await toolHandler({ id: 'test-route-id' });

    expect(mockFetchAndProcessUtil.getItem).toHaveBeenCalledWith({
      itemName: 'route',
      query: routeByIdQuery,
      variables: {
        id: 'test-route-id',
        distanceUnit: DistanceUnit.KILOMETER,
        temperatureUnit: TemperatureUnit.CELSIUS,
        weightUnit: WeightUnit.KILOGRAM,
        stateOfChargeUnit: StateOfChargeUnit.KILOMETER,
      },
      mapFunction: expect.any(Function),
    });
  });

  it('should use metric units when units parameter is "metric"', async () => {
    const mockResult = { success: true };
    // @ts-ignore: Ignoring type errors for testing purposes
    mockFetchAndProcessUtil.getItem.mockResolvedValue(mockResult);
    mockMappingRouteUtil.mapRoute.mockReturnValue(['test route']);

    await toolHandler({ id: 'test-route-id', units: 'metric' });

    expect(mockFetchAndProcessUtil.getItem).toHaveBeenCalledWith({
      itemName: 'route',
      query: routeByIdQuery,
      variables: {
        id: 'test-route-id',
        distanceUnit: DistanceUnit.KILOMETER,
        temperatureUnit: TemperatureUnit.CELSIUS,
        weightUnit: WeightUnit.KILOGRAM,
        stateOfChargeUnit: StateOfChargeUnit.KILOMETER,
      },
      mapFunction: expect.any(Function),
    });
  });

  it('should use imperial units when units parameter is "imperial"', async () => {
    const mockResult = { success: true };
    // @ts-ignore: Ignoring type errors for testing purposes
    mockFetchAndProcessUtil.getItem.mockResolvedValue(mockResult);
    mockMappingRouteUtil.mapRoute.mockReturnValue(['test route']);

    await toolHandler({ id: 'test-route-id', units: 'imperial' });

    expect(mockFetchAndProcessUtil.getItem).toHaveBeenCalledWith({
      itemName: 'route',
      query: routeByIdQuery,
      variables: {
        id: 'test-route-id',
        distanceUnit: DistanceUnit.MILE,
        temperatureUnit: TemperatureUnit.FAHRENHEIT,
        weightUnit: WeightUnit.POUND,
        stateOfChargeUnit: StateOfChargeUnit.MILE,
      },
      mapFunction: expect.any(Function),
    });
  });

  it('should call MappingRouteUtil.mapRoute with correct parameters in mapFunction', async () => {
    const mockResult = { success: true };
    const mockRoute = { id: 'test-route', distance: 100 };
    // @ts-ignore: Ignoring type errors for testing purposes
    mockFetchAndProcessUtil.getItem.mockResolvedValue(mockResult);
    mockMappingRouteUtil.mapRoute.mockReturnValue(['mapped route']);

    await toolHandler({ id: 'test-route-id', units: 'metric' });

    const mapFunction = mockFetchAndProcessUtil.getItem.mock.calls[0][0].mapFunction;
    mapFunction(mockRoute);

    expect(mockMappingRouteUtil.mapRoute).toHaveBeenCalledWith({
      route: mockRoute,
      distanceUnit: DistanceUnit.KILOMETER,
      temperatureUnit: TemperatureUnit.CELSIUS,
      weightUnit: WeightUnit.KILOGRAM,
      stateOfChargeUnit: StateOfChargeUnit.KILOMETER,
    });
  });

  it('should return the result from FetchAndProcessUtil.getItem', async () => {
    const mockResult = { success: true, data: 'test data' };
    // @ts-ignore: Ignoring type errors for testing purposes
    mockFetchAndProcessUtil.getItem.mockResolvedValue(mockResult);
    mockMappingRouteUtil.mapRoute.mockReturnValue(['test route']);

    const result = await toolHandler({ id: 'test-route-id' });

    expect(result).toBe(mockResult);
  });

  it('should handle errors from FetchAndProcessUtil.getItem', async () => {
    const mockError = new Error('Fetch failed');
    mockFetchAndProcessUtil.getItem.mockRejectedValue(mockError);

    await expect(toolHandler({ id: 'test-route-id' })).rejects.toThrow('Fetch failed');
  });
});
