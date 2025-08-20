import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { FetchAndProcessUtil, MappingStationUtil } from '../../../../utils';
import { registerStationList } from '../station-list';

jest.mock('../../../../utils', () => ({
  FetchAndProcessUtil: {
    getList: jest.fn(),
  },
  MappingStationUtil: {
    mapStationList: jest.fn(),
  },
}));

describe('registerStationList', () => {
  let mockServer: jest.Mocked<McpServer>;
  let mockTool: jest.Mock;

  beforeEach(() => {
    mockTool = jest.fn();
    mockServer = {
      tool: mockTool,
    } as any;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should register station_list tool with correct name and description', () => {
    registerStationList(mockServer);

    expect(mockServer.tool).toHaveBeenCalledTimes(1);
    expect(mockServer.tool).toHaveBeenCalledWith(
      'station_list',
      'Retrieves a list of charging station available in the Chargetrip API.',
      expect.any(Object),
      expect.any(Function),
    );
  });

  it('should call FetchAndProcessUtil.getList with correct parameters', async () => {
    const mockResult: CallToolResult = { content: [{ type: 'text', text: 'test result' }] };
    (FetchAndProcessUtil.getList as jest.Mock).mockResolvedValue(mockResult);

    registerStationList(mockServer);

    const toolHandler = (mockServer.tool as jest.Mock).mock.calls[0][3];
    const input = {
      page: 1,
      size: 10,
      search: 'test station',
      filter: {
        powers: [50, 150],
        amenities: ['park'],
        power_groups: ['FAST'],
        connectors: ['IEC_62196_T2_COMBO'],
        available_only: true,
        preferred_operator: false,
      },
    };

    const result = await toolHandler(input);

    expect(FetchAndProcessUtil.getList).toHaveBeenCalledWith({
      query: expect.any(String),
      variables: {
        size: 10,
        page: 1,
        search: 'test station',
        filter: {
          powers: [50, 150],
          amenities: ['park'],
          power_groups: ['FAST'],
          connectors: ['IEC_62196_T2_COMBO'],
          available_only: true,
          preferred_operator: false,
        },
      },
      mapFunction: expect.any(Function),
    });
    expect(result).toBe(mockResult);
  });

  it('should handle minimal input parameters', async () => {
    const mockResult: CallToolResult = { content: [{ type: 'text', text: 'minimal result' }] };
    (FetchAndProcessUtil.getList as jest.Mock).mockResolvedValue(mockResult);

    registerStationList(mockServer);

    const toolHandler = (mockServer.tool as jest.Mock).mock.calls[0][3];
    const input = {
      page: 1,
      size: 20,
    };

    await toolHandler(input);

    expect(FetchAndProcessUtil.getList).toHaveBeenCalledWith({
      query: expect.any(String),
      variables: {
        size: 20,
        page: 1,
        search: undefined,
        filter: undefined,
      },
      mapFunction: expect.any(Function),
    });
  });

  it('should handle empty filter object', async () => {
    const mockResult: CallToolResult = { content: [{ type: 'text', text: 'empty filter result' }] };
    (FetchAndProcessUtil.getList as jest.Mock).mockResolvedValue(mockResult);

    registerStationList(mockServer);

    const toolHandler = (mockServer.tool as jest.Mock).mock.calls[0][3];
    const input = {
      page: 1,
      size: 5,
      filter: {},
    };

    await toolHandler(input);

    expect(FetchAndProcessUtil.getList).toHaveBeenCalledWith({
      query: expect.any(String),
      variables: {
        size: 5,
        page: 1,
        search: undefined,
        filter: {},
      },
      mapFunction: expect.any(Function),
    });
  });

  it('should propagate errors from FetchAndProcessUtil.getList', async () => {
    const mockError = new Error('API error');
    (FetchAndProcessUtil.getList as jest.Mock).mockRejectedValue(mockError);

    registerStationList(mockServer);

    const toolHandler = (mockServer.tool as jest.Mock).mock.calls[0][3];
    const input = { page: 1, size: 10 };

    await expect(toolHandler(input)).rejects.toThrow('API error');
  });

  it('should use correct mapFunction that calls MappingStationUtil.mapStationList', async () => {
    const mockResult: CallToolResult = { content: [{ type: 'text', text: 'mapped result' }] };
    const mockMappedStation = ['Station 1 mapped', 'Station 2 mapped'];

    (FetchAndProcessUtil.getList as jest.Mock).mockResolvedValue(mockResult);
    (MappingStationUtil.mapStationList as jest.Mock).mockReturnValue(mockMappedStation);

    registerStationList(mockServer);

    const toolHandler = (mockServer.tool as jest.Mock).mock.calls[0][3];
    const input = { page: 1, size: 10 };

    await toolHandler(input);

    const mapFunction = (FetchAndProcessUtil.getList as jest.Mock).mock.calls[0][0].mapFunction;
    const mockStation = { id: 'station-1', name: 'Test Station' };

    const result = mapFunction(mockStation);

    expect(MappingStationUtil.mapStationList).toHaveBeenCalledWith({ station: mockStation });
    expect(result).toBe('Station 1 mapped\nStation 2 mapped');
  });

  it('should handle partial filter properties', async () => {
    const mockResult: CallToolResult = {
      content: [{ type: 'text', text: 'partial filter result' }],
    };
    (FetchAndProcessUtil.getList as jest.Mock).mockResolvedValue(mockResult);

    registerStationList(mockServer);

    const toolHandler = (mockServer.tool as jest.Mock).mock.calls[0][3];
    const input = {
      page: 2,
      size: 15,
      search: 'charging point',
      filter: {
        powers: [22, 50],
        available_only: true,
      },
    };

    await toolHandler(input);

    expect(FetchAndProcessUtil.getList).toHaveBeenCalledWith({
      query: expect.any(String),
      variables: {
        size: 15,
        page: 2,
        search: 'charging point',
        filter: {
          powers: [22, 50],
          available_only: true,
        },
      },
      mapFunction: expect.any(Function),
    });
  });

  it('should handle filter with multiple amenities and connectors', async () => {
    const mockResult: CallToolResult = {
      content: [{ type: 'text', text: 'multiple filters result' }],
    };
    (FetchAndProcessUtil.getList as jest.Mock).mockResolvedValue(mockResult);

    registerStationList(mockServer);

    const toolHandler = (mockServer.tool as jest.Mock).mock.calls[0][3];
    const input = {
      page: 3,
      size: 25,
      filter: {
        amenities: ['park', 'coffee', 'restroom'],
        connectors: ['IEC_62196_T2_COMBO', 'CHADEMO', 'IEC_62196_T2'],
        power_groups: ['SLOW', 'FAST', 'TURBO'],
      },
    };

    await toolHandler(input);

    expect(FetchAndProcessUtil.getList).toHaveBeenCalledWith({
      query: expect.any(String),
      variables: {
        size: 25,
        page: 3,
        search: undefined,
        filter: {
          amenities: ['park', 'coffee', 'restroom'],
          connectors: ['IEC_62196_T2_COMBO', 'CHADEMO', 'IEC_62196_T2'],
          power_groups: ['SLOW', 'FAST', 'TURBO'],
        },
      },
      mapFunction: expect.any(Function),
    });
  });

  it('should handle filter with preferred_operator set to true', async () => {
    const mockResult: CallToolResult = {
      content: [{ type: 'text', text: 'preferred operator result' }],
    };
    (FetchAndProcessUtil.getList as jest.Mock).mockResolvedValue(mockResult);

    registerStationList(mockServer);

    const toolHandler = (mockServer.tool as jest.Mock).mock.calls[0][3];
    const input = {
      page: 1,
      size: 10,
      filter: {
        preferred_operator: true,
        available_only: false,
      },
    };

    await toolHandler(input);

    expect(FetchAndProcessUtil.getList).toHaveBeenCalledWith({
      query: expect.any(String),
      variables: {
        size: 10,
        page: 1,
        search: undefined,
        filter: {
          preferred_operator: true,
          available_only: false,
        },
      },
      mapFunction: expect.any(Function),
    });
  });

  it('should handle mapFunction with empty array return from MappingStationUtil', async () => {
    const mockResult: CallToolResult = {
      content: [{ type: 'text', text: 'empty mapping result' }],
    };
    (FetchAndProcessUtil.getList as jest.Mock).mockResolvedValue(mockResult);
    (MappingStationUtil.mapStationList as jest.Mock).mockReturnValue([]);

    registerStationList(mockServer);

    const toolHandler = (mockServer.tool as jest.Mock).mock.calls[0][3];
    await toolHandler({ page: 1, size: 10 });

    const mapFunction = (FetchAndProcessUtil.getList as jest.Mock).mock.calls[0][0].mapFunction;
    const mockStation = { id: 'empty-station' };

    const result = mapFunction(mockStation);

    expect(result).toBe('');
  });

  it('should handle mapFunction with single item array return from MappingStationUtil', async () => {
    const mockResult: CallToolResult = {
      content: [{ type: 'text', text: 'single mapping result' }],
    };
    (FetchAndProcessUtil.getList as jest.Mock).mockResolvedValue(mockResult);
    (MappingStationUtil.mapStationList as jest.Mock).mockReturnValue(['Single station info']);

    registerStationList(mockServer);

    const toolHandler = (mockServer.tool as jest.Mock).mock.calls[0][3];
    await toolHandler({ page: 1, size: 10 });

    const mapFunction = (FetchAndProcessUtil.getList as jest.Mock).mock.calls[0][0].mapFunction;
    const mockStation = { id: 'single-station' };

    const result = mapFunction(mockStation);

    expect(MappingStationUtil.mapStationList).toHaveBeenCalledWith({ station: mockStation });
    expect(result).toBe('Single station info');
  });
});
