import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { FEET_TO_METERS_CONVERSION_FACTOR, stationAroundQuery } from '../../../../constants';
import { FetchAndProcessUtil, MappingStationUtil } from '../../../../utils';
import { registerStationAround } from '../station-around';

// Mock dependencies
jest.mock('../../../../utils', () => ({
  FetchAndProcessUtil: {
    getList: jest.fn(),
  },
  MappingStationUtil: {
    mapStationList: jest.fn(),
  },
}));

jest.mock('../../../../constants', () => ({
  FEET_TO_METERS_CONVERSION_FACTOR: 0.3048,
  stationAroundQuery: 'mock-query',
}));

describe('registerStationAround', () => {
  let mockServer: McpServer;
  let mockTool: jest.Mock;

  beforeEach(() => {
    mockTool = jest.fn();
    mockServer = {
      tool: mockTool,
    } as any;

    jest.clearAllMocks();
  });

  it('should register the station_around tool', () => {
    registerStationAround(mockServer);

    expect(mockTool).toHaveBeenCalledTimes(1);
    expect(mockTool).toHaveBeenCalledWith(
      'station_around',
      'Retrieves a list of charging station around a location from the Chargetrip API.',
      expect.any(Object),
      expect.any(Function),
    );
  });

  describe('tool handler', () => {
    let toolHandler: Function;

    beforeEach(() => {
      registerStationAround(mockServer);
      toolHandler = mockTool.mock.calls[0][3];

      (FetchAndProcessUtil.getList as jest.Mock).mockResolvedValue({
        content: [{ type: 'text', text: 'mock-result' }],
      });

      (MappingStationUtil.mapStationList as jest.Mock).mockReturnValue(['mapped-station']);
    });

    it('should handle metric units without conversion', async () => {
      const input = {
        size: 10,
        page: 1,
        search: 'test',
        filter: {
          location: {
            type: 'Point' as const,
            coordinates: [1, 2],
          },
          distance: 1000,
        },
        units: 'metric' as const,
      };

      await toolHandler(input);

      expect(FetchAndProcessUtil.getList).toHaveBeenCalledWith({
        query: stationAroundQuery,
        variables: {
          size: 10,
          page: 1,
          search: 'test',
          filter: {
            location: {
              type: 'Point',
              coordinates: [1, 2],
            },
            distance: 1000,
          },
        },
        mapFunction: expect.any(Function),
      });
    });

    it('should convert distance from feet to meters for imperial units', async () => {
      const input = {
        size: 10,
        page: 1,
        filter: {
          location: {
            type: 'Point' as const,
            coordinates: [1, 2],
          },
          distance: 1000,
        },
        units: 'imperial' as const,
      };

      await toolHandler(input);

      expect(FetchAndProcessUtil.getList).toHaveBeenCalledWith({
        query: stationAroundQuery,
        variables: {
          size: 10,
          page: 1,
          search: undefined,
          filter: {
            location: {
              type: 'Point',
              coordinates: [1, 2],
            },
            distance: Math.floor(1000 * FEET_TO_METERS_CONVERSION_FACTOR),
          },
        },
        mapFunction: expect.any(Function),
      });
    });

    it('should handle all optional filter parameters', async () => {
      const input = {
        size: 5,
        page: 2,
        search: 'charging',
        filter: {
          location: {
            type: 'Point' as const,
            coordinates: [10, 20],
          },
          distance: 500,
          powers: [50, 150],
          amenities: ['park', 'coffee'],
          power_groups: ['SLOW', 'FAST'],
          connectors: ['IEC_62196_T2_COMBO'],
          available_only: true,
          preferred_operator: false,
        },
        units: 'metric' as const,
      };

      await toolHandler(input);

      expect(FetchAndProcessUtil.getList).toHaveBeenCalledWith({
        query: stationAroundQuery,
        variables: {
          size: 5,
          page: 2,
          search: 'charging',
          filter: {
            location: {
              type: 'Point',
              coordinates: [10, 20],
            },
            distance: 500,
            powers: [50, 150],
            amenities: ['park', 'coffee'],
            power_groups: ['SLOW', 'FAST'],
            connectors: ['IEC_62196_T2_COMBO'],
            available_only: true,
            preferred_operator: false,
          },
        },
        mapFunction: expect.any(Function),
      });
    });

    it('should handle undefined search parameter', async () => {
      const input = {
        size: 10,
        page: 1,
        filter: {
          location: {
            type: 'Point' as const,
            coordinates: [1, 2],
          },
          distance: 1000,
        },
        units: 'metric' as const,
      };

      await toolHandler(input);

      const calledVariables = (FetchAndProcessUtil.getList as jest.Mock).mock.calls[0][0].variables;
      expect(calledVariables.search).toBeUndefined();
    });

    it('should return the result from FetchAndProcessUtil.getList', async () => {
      const mockResult = {
        content: [{ type: 'text', text: 'stations-data' }],
      };

      (FetchAndProcessUtil.getList as jest.Mock).mockResolvedValue(mockResult);

      const input = {
        size: 10,
        page: 1,
        filter: {
          location: {
            type: 'Point' as const,
            coordinates: [1, 2],
          },
          distance: 1000,
        },
        units: 'metric' as const,
      };

      const result = await toolHandler(input);

      expect(result).toBe(mockResult);
    });

    it('should floor the distance conversion result', async () => {
      const input = {
        size: 10,
        page: 1,
        filter: {
          location: {
            type: 'Point' as const,
            coordinates: [1, 2],
          },
          distance: 1000.7,
        },
        units: 'imperial' as const,
      };

      await toolHandler(input);

      const expectedDistance = Math.floor(1000.7 * FEET_TO_METERS_CONVERSION_FACTOR);
      const calledVariables = (FetchAndProcessUtil.getList as jest.Mock).mock.calls[0][0].variables;

      expect(calledVariables.filter.distance).toBe(expectedDistance);
    });
  });

  describe('mapFunction', () => {
    let mapFunction: Function;

    beforeEach(() => {
      const spyOnFetchAndProcessUtilGetList = jest.spyOn(FetchAndProcessUtil, 'getList');

      registerStationAround(mockServer);
      mockTool.mock.calls[0][3]({
        size: 10,
        page: 1,
        filter: {
          location: {
            type: 'Point' as const,
            coordinates: [1, 2],
          },
          distance: 1000,
        },
        units: 'metric' as const,
      } as any); // Call the tool handler to initialize

      const getListCall = spyOnFetchAndProcessUtilGetList.mock.calls[0][0];
      mapFunction = getListCall.mapFunction;
    });

    it('should call MappingStationUtil.mapStationList with correct parameters', () => {
      const mockStation = {
        id: 'station-1',
        name: 'Test Station',
        location: { coordinates: [1, 2] },
      };
      const mockMappedResult = ['line1', 'line2', 'line3'];

      (MappingStationUtil.mapStationList as jest.Mock).mockReturnValue(mockMappedResult);

      mapFunction(mockStation);

      expect(MappingStationUtil.mapStationList).toHaveBeenCalledWith({
        station: mockStation,
      });
    });

    it('should return joined result from MappingStationUtil.mapStationList', () => {
      const mockStation = { id: 'station-1' };
      const mockMappedResult = ['line1', 'line2', 'line3'];

      (MappingStationUtil.mapStationList as jest.Mock).mockReturnValue(mockMappedResult);

      const result = mapFunction(mockStation);

      expect(result).toBe('line1\nline2\nline3');
    });

    it('should handle empty array from MappingStationUtil.mapStationList', () => {
      const mockStation = { id: 'station-1' };

      (MappingStationUtil.mapStationList as jest.Mock).mockReturnValue([]);

      const result = mapFunction(mockStation);

      expect(result).toBe('');
    });

    it('should handle single item array from MappingStationUtil.mapStationList', () => {
      const mockStation = { id: 'station-1' };

      (MappingStationUtil.mapStationList as jest.Mock).mockReturnValue(['single-line']);

      const result = mapFunction(mockStation);

      expect(result).toBe('single-line');
    });
  });
});
