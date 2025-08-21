import { EmissionUnit } from '@chargetrip/types';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { emissionsQuery } from '../../../../constants';
import { FetchAndProcessUtil, MappingEmissionsUtil } from '../../../../utils';
import { registerEmissionsById } from '../emissions-by-id';

jest.mock('../../../../utils', () => ({
  FetchAndProcessUtil: {
    getItem: jest.fn(),
  },
  MappingEmissionsUtil: {
    mapEmissions: jest.fn(),
  },
}));

describe('registerEmissionsById', () => {
  let mockServer: jest.Mocked<McpServer>;
  let mockToolHandler: jest.MockedFunction<any>;

  beforeEach(() => {
    mockToolHandler = jest.fn();
    mockServer = {
      tool: jest.fn().mockImplementation((name, description, schema, handler) => {
        mockToolHandler = handler;
      }),
    } as any;

    (MappingEmissionsUtil.mapEmissions as jest.Mock).mockReturnValue(['mapped emissions']);
    (FetchAndProcessUtil.getItem as jest.Mock).mockResolvedValue({
      content: [{ type: 'text', text: 'mocked response' }],
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should register the tool with correct name, description and schema', () => {
    registerEmissionsById(mockServer);

    expect(mockServer.tool).toHaveBeenCalledWith(
      'emission_by_route_id',
      'Retrieves the emissions (carbon footprint or CO2) for a route by the route ID and the route details ID from the Chargetrip API.',
      expect.objectContaining({
        routeId: expect.any(Object),
        routeDetailsId: expect.any(Object),
        units: expect.any(Object),
      }),
      expect.any(Function),
    );
  });

  it('should handle metric units correctly', async () => {
    registerEmissionsById(mockServer);

    const input = {
      routeId: 'route123',
      routeDetailsId: 'details456',
      units: 'metric' as const,
    };

    await mockToolHandler(input);

    expect(FetchAndProcessUtil.getItem).toHaveBeenCalledWith({
      itemName: 'emissions',
      query: emissionsQuery,
      operationType: 'query',
      variables: {
        routeId: 'route123',
        routeDetailsId: 'details456',
        emissionUnit: EmissionUnit.GRAM,
      },
      mapFunction: expect.any(Function),
    });
  });

  it('should handle imperial units correctly', async () => {
    registerEmissionsById(mockServer);

    const input = {
      routeId: 'route789',
      routeDetailsId: 'details101',
      units: 'imperial' as const,
    };

    await mockToolHandler(input);

    expect(FetchAndProcessUtil.getItem).toHaveBeenCalledWith({
      itemName: 'emissions',
      query: emissionsQuery,
      operationType: 'query',
      variables: {
        routeId: 'route789',
        routeDetailsId: 'details101',
        emissionUnit: EmissionUnit.OUNCE,
      },
      mapFunction: expect.any(Function),
    });
  });

  it('should call MappingEmissionsUtil.mapEmissions with correct parameters in mapFunction', async () => {
    registerEmissionsById(mockServer);

    const input = {
      routeId: 'route123',
      routeDetailsId: 'details456',
      units: 'metric' as const,
    };

    await mockToolHandler(input);

    const mapFunction = (FetchAndProcessUtil.getItem as jest.Mock).mock.calls[0][0].mapFunction;
    const mockEmissions = { data: 'test emissions' };

    mapFunction(mockEmissions);

    expect(MappingEmissionsUtil.mapEmissions).toHaveBeenCalledWith({
      routeId: 'route123',
      routeDetailsId: 'details456',
      emissions: mockEmissions,
      emissionUnit: EmissionUnit.GRAM,
    });
  });

  it('should return joined mapped emissions', async () => {
    registerEmissionsById(mockServer);

    const input = {
      routeId: 'route123',
      routeDetailsId: 'details456',
      units: 'metric' as const,
    };

    const result = await mockToolHandler(input);

    expect(result).toEqual({
      content: [{ type: 'text', text: 'mocked response' }],
    });
  });

  it('should handle errors from FetchAndProcessUtil', async () => {
    const mockError = new Error('Fetch failed');
    (FetchAndProcessUtil.getItem as jest.Mock).mockRejectedValue(mockError);

    registerEmissionsById(mockServer);

    const input = {
      routeId: 'route123',
      routeDetailsId: 'details456',
      units: 'metric' as const,
    };

    await expect(mockToolHandler(input)).rejects.toThrow('Fetch failed');
  });
});
