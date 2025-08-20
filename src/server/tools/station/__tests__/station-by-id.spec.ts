import { DistanceUnit, WeightUnit } from '@chargetrip/types';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { stationQuery } from '../../../../constants';
import { FetchAndProcessUtil, MappingStationUtil } from '../../../../utils';
import { registerStationById } from '../station-by-id';

jest.mock('../../../../utils');

describe('registerStationById', () => {
  let mockServer: jest.Mocked<McpServer>;
  let mockToolCallback: jest.MockedFunction<any>;

  beforeEach(() => {
    mockServer = {
      tool: jest.fn(),
    } as any;

    jest.clearAllMocks();
  });

  it('should register the station_by_id tool with correct parameters', () => {
    registerStationById(mockServer);

    expect(mockServer.tool).toHaveBeenCalledWith(
      'station_by_id',
      'Retrieves full details of a charging station by its ID or by one of the EVSEs ID from the Chargetrip API.',
      expect.objectContaining({
        id: expect.any(Object),
        evse_id: expect.any(Object),
        units: expect.any(Object),
      }),
      expect.any(Function),
    );
  });

  describe('tool callback', () => {
    beforeEach(() => {
      registerStationById(mockServer);
      mockToolCallback = mockServer.tool.mock.calls[0][3];
    });

    it('should handle metric units correctly', async () => {
      const mockResult: CallToolResult = { content: [{ type: 'text', text: 'mock result' }] };
      (FetchAndProcessUtil.getItem as jest.Mock).mockResolvedValue(mockResult);
      (MappingStationUtil.mapStation as jest.Mock).mockReturnValue(['mapped station']);

      const input = { id: 'station123', units: 'metric' as const };
      const result = await mockToolCallback(input);

      expect(FetchAndProcessUtil.getItem).toHaveBeenCalledWith({
        itemName: 'station',
        query: stationQuery,
        variables: {
          id: 'station123',
          evse_id: undefined,
          distanceUnit: DistanceUnit.KILOMETER,
          weightUnit: WeightUnit.KILOGRAM,
        },
        mapFunction: expect.any(Function),
      });
      expect(result).toBe(mockResult);
    });

    it('should handle imperial units correctly', async () => {
      const mockResult: CallToolResult = { content: [{ type: 'text', text: 'mock result' }] };
      (FetchAndProcessUtil.getItem as jest.Mock).mockResolvedValue(mockResult);

      const input = { evse_id: 'evse456', units: 'imperial' as const };
      await mockToolCallback(input);

      expect(FetchAndProcessUtil.getItem).toHaveBeenCalledWith({
        itemName: 'station',
        query: stationQuery,
        variables: {
          id: undefined,
          evse_id: 'evse456',
          distanceUnit: DistanceUnit.MILE,
          weightUnit: WeightUnit.POUND,
        },
        mapFunction: expect.any(Function),
      });
    });

    it('should handle both id and evse_id provided', async () => {
      const mockResult: CallToolResult = { content: [{ type: 'text', text: 'mock result' }] };
      (FetchAndProcessUtil.getItem as jest.Mock).mockResolvedValue(mockResult);

      const input = { id: 'station123', evse_id: 'evse456', units: 'metric' as const };
      await mockToolCallback(input);

      expect(FetchAndProcessUtil.getItem).toHaveBeenCalledWith({
        itemName: 'station',
        query: stationQuery,
        variables: {
          id: 'station123',
          evse_id: 'evse456',
          distanceUnit: DistanceUnit.KILOMETER,
          weightUnit: WeightUnit.KILOGRAM,
        },
        mapFunction: expect.any(Function),
      });
    });

    it('should handle mapFunction correctly', async () => {
      const mockStation = { id: 'station123', name: 'Test Station' };
      const mockMappedResult = ['line1', 'line2', 'line3'];
      (MappingStationUtil.mapStation as jest.Mock).mockReturnValue(mockMappedResult);

      registerStationById(mockServer);
      const mapFunction = (FetchAndProcessUtil.getItem as jest.Mock).mock.calls[0]?.[0]
        ?.mapFunction;

      if (mapFunction) {
        const result = mapFunction(mockStation);

        expect(MappingStationUtil.mapStation).toHaveBeenCalledWith({
          station: mockStation,
          units: {
            distanceUnit: DistanceUnit.KILOMETER,
            weightUnit: WeightUnit.KILOGRAM,
          },
        });
        expect(result).toBe('line1\nline2\nline3');
      }
    });

    it('should propagate errors from FetchAndProcessUtil', async () => {
      const mockError = new Error('API Error');
      (FetchAndProcessUtil.getItem as jest.Mock).mockRejectedValue(mockError);

      const input = { id: 'station123', units: 'metric' as const };

      await expect(mockToolCallback(input)).rejects.toThrow('API Error');
    });
  });

  it('should handle mapFunction with imperial units', async () => {
    const mockStation = { id: 'station456', name: 'Imperial Station' };
    const mockMappedResult = ['imperial line1', 'imperial line2'];
    (MappingStationUtil.mapStation as jest.Mock).mockReturnValue(mockMappedResult);

    const input = { id: 'station456', units: 'imperial' as const };
    await mockToolCallback(input);

    const mapFunction = (FetchAndProcessUtil.getItem as jest.Mock).mock.calls[0]?.[0]?.mapFunction;

    if (mapFunction) {
      const result = mapFunction(mockStation);

      expect(MappingStationUtil.mapStation).toHaveBeenCalledWith({
        station: mockStation,
        units: {
          distanceUnit: DistanceUnit.MILE,
          weightUnit: WeightUnit.POUND,
        },
      });
      expect(result).toBe('imperial line1\nimperial line2');
    }
  });

  it('should handle mapFunction with empty mapping result', async () => {
    const mockStation = { id: 'station789', name: 'Empty Station' };
    (MappingStationUtil.mapStation as jest.Mock).mockReturnValue([]);

    const input = { id: 'station789', units: 'metric' as const };
    await mockToolCallback(input);

    const mapFunction = (FetchAndProcessUtil.getItem as jest.Mock).mock.calls[0]?.[0]?.mapFunction;

    if (mapFunction) {
      const result = mapFunction(mockStation);
      expect(result).toBe('');
    }
  });

  it('should handle mapFunction with single line result', async () => {
    const mockStation = { id: 'station999', name: 'Single Line Station' };
    (MappingStationUtil.mapStation as jest.Mock).mockReturnValue(['single line']);

    const input = { id: 'station999', units: 'metric' as const };
    await mockToolCallback(input);

    const mapFunction = (FetchAndProcessUtil.getItem as jest.Mock).mock.calls[0]?.[0]?.mapFunction;

    if (mapFunction) {
      const result = mapFunction(mockStation);
      expect(result).toBe('single line');
    }
  });

  it('should handle undefined id and evse_id', async () => {
    const mockResult: CallToolResult = { content: [{ type: 'text', text: 'mock result' }] };
    (FetchAndProcessUtil.getItem as jest.Mock).mockResolvedValue(mockResult);

    const input = { units: 'metric' as const };
    await mockToolCallback(input);

    expect(FetchAndProcessUtil.getItem).toHaveBeenCalledWith({
      itemName: 'station',
      query: stationQuery,
      variables: {
        id: undefined,
        evse_id: undefined,
        distanceUnit: DistanceUnit.KILOMETER,
        weightUnit: WeightUnit.KILOGRAM,
      },
      mapFunction: expect.any(Function),
    });
  });

  it('should handle empty string id and evse_id', async () => {
    const mockResult: CallToolResult = { content: [{ type: 'text', text: 'mock result' }] };
    (FetchAndProcessUtil.getItem as jest.Mock).mockResolvedValue(mockResult);

    const input = { id: '', evse_id: '', units: 'imperial' as const };
    await mockToolCallback(input);

    expect(FetchAndProcessUtil.getItem).toHaveBeenCalledWith({
      itemName: 'station',
      query: stationQuery,
      variables: {
        id: '',
        evse_id: '',
        distanceUnit: DistanceUnit.MILE,
        weightUnit: WeightUnit.POUND,
      },
      mapFunction: expect.any(Function),
    });
  });
});
