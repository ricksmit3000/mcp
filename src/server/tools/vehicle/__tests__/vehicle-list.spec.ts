import {
  DistanceUnit,
  Vehicle,
  VehicleAvailabilityStatus,
  VehicleDrivetrainType,
  VehicleImageType,
  VehiclePurpose,
  VehicleType,
} from '@chargetrip/types';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { vehicleListQuery } from '../../../../constants';
import { FetchAndProcessUtil, MappingVehicleUtil } from '../../../../utils';
import { registerVehicleList } from '../vehicle-list';

jest.mock('../../../../utils', () => ({
  FetchAndProcessUtil: {
    getList: jest.fn(),
  },
  MappingVehicleUtil: {
    mapVehicleList: jest.fn(),
  },
}));

describe('registerVehicleList', () => {
  let mockServer: jest.Mocked<McpServer>;
  let mockTool: jest.Mock;
  const mockVehicle: Vehicle = {
    id: '1',
    naming: {
      make: 'Make',
      model: 'Model',
      chargetrip_version: 'Version',
    },
    connectors: [],
    adapters: [],
    availability: VehicleAvailabilityStatus.AVAILABLE,
    battery: { full_kwh: 100, usable_kwh: 90 },
    body: { height: 1000, weight: 1900, width: 1200, seats: 5 },
    connect: { providers: [] },
    drivetrain: {
      type: VehicleDrivetrainType.BEV,
    },
    media: {
      image: {
        type: VehicleImageType.IMAGE,
        url: '',
        width: 10,
        height: 10,
        thumbnail_url: '',
        thumbnail_width: 10,
        thumbnail_height: 10,
      },
      brand: {
        type: VehicleImageType.BRAND,
        url: '',
        width: 10,
        height: 10,
        thumbnail_url: '',
        thumbnail_width: 10,
        thumbnail_height: 10,
      },
      image_list: [],
      make: {
        type: VehicleImageType.BRAND,
        url: '',
        width: 10,
        height: 10,
        thumbnail_url: '',
        thumbnail_width: 10,
        thumbnail_height: 10,
      },
      video: {},
      video_list: [],
    },
    purpose: VehiclePurpose.PASSENGER,
    range: {
      best: { city: 100, combined: 100, highway: 100 },
      worst: { city: 50, combined: 50, highway: 50 },
      chargetrip_range: { best: 80, worst: 50 },
    },
    region: [],
    routing: {
      fast_charging_support: true,
    },
    type: VehicleType.CAR,
  } as Vehicle;

  beforeEach(() => {
    mockTool = jest.fn();
    mockServer = {
      tool: mockTool,
    } as any;
    jest.clearAllMocks();
  });

  it('should register the vehicle_list tool with correct parameters', () => {
    registerVehicleList(mockServer);

    expect(mockTool).toHaveBeenCalledTimes(1);
    expect(mockTool).toHaveBeenCalledWith(
      'vehicle_list',
      'Retrieves a list of vehicles available in the Chargetrip API.',
      expect.any(Object),
      expect.any(Function),
    );
  });

  it('should handle tool execution with metric units', async () => {
    const mockResult: CallToolResult = { content: [{ type: 'text', text: 'mapped vehicle data' }] };

    (FetchAndProcessUtil.getList as jest.Mock).mockResolvedValue(mockResult);
    (MappingVehicleUtil.mapVehicleList as jest.Mock).mockReturnValue(['mapped vehicle data']);

    registerVehicleList(mockServer);
    const toolHandler = mockTool.mock.calls[0][3];

    const input = {
      page: 1,
      size: 10,
      units: 'metric' as const,
    };

    const result = await toolHandler(input);

    expect(FetchAndProcessUtil.getList).toHaveBeenCalledWith({
      query: vehicleListQuery,
      variables: {
        size: 10,
        page: 1,
        search: undefined,
        country: undefined,
        filter: undefined,
        distanceUnit: DistanceUnit.KILOMETER,
      },
      mapFunction: expect.any(Function),
    });
    expect(result).toBe(mockResult);
  });

  it('should handle tool execution with imperial units', async () => {
    const mockResult: CallToolResult = { content: [{ type: 'text', text: 'mapped vehicle data' }] };

    (FetchAndProcessUtil.getList as jest.Mock).mockResolvedValue(mockResult);
    (MappingVehicleUtil.mapVehicleList as jest.Mock).mockReturnValue(['mapped vehicle data']);

    registerVehicleList(mockServer);
    const toolHandler = mockTool.mock.calls[0][3];

    const input = {
      page: 1,
      size: 10,
      units: 'imperial' as const,
    };

    await toolHandler(input);

    expect(FetchAndProcessUtil.getList).toHaveBeenCalledWith({
      query: vehicleListQuery,
      variables: {
        size: 10,
        page: 1,
        search: undefined,
        country: undefined,
        filter: undefined,
        distanceUnit: DistanceUnit.MILE,
      },
      mapFunction: expect.any(Function),
    });
  });

  it('should handle tool execution with all optional parameters', async () => {
    const mockResult: CallToolResult = { content: [{ type: 'text', text: 'mapped vehicle data' }] };

    (FetchAndProcessUtil.getList as jest.Mock).mockResolvedValue(mockResult);
    (MappingVehicleUtil.mapVehicleList as jest.Mock).mockReturnValue(['mapped vehicle data']);

    registerVehicleList(mockServer);
    const toolHandler = mockTool.mock.calls[0][3];

    const input = {
      country: 'DE' as const,
      search: 'Tesla',
      page: 2,
      size: 20,
      filter: {
        availability: ['available' as const],
        drivetrain: ['BEV' as const],
        connect: {
          providers: ['Enode' as const],
        },
        region: ['EU' as const],
        purpose: ['passenger' as const],
        type: ['car' as const],
      },
      units: 'metric' as const,
    };

    await toolHandler(input);

    expect(FetchAndProcessUtil.getList).toHaveBeenCalledWith({
      query: vehicleListQuery,
      variables: {
        size: 20,
        page: 2,
        search: 'Tesla',
        country: 'DE',
        filter: input.filter,
        distanceUnit: DistanceUnit.KILOMETER,
      },
      mapFunction: expect.any(Function),
    });
  });

  it('should use correct mapping function that calls MappingVehicleUtil', async () => {
    const mockResult: CallToolResult = { content: [{ type: 'text', text: 'mapped vehicle data' }] };

    (FetchAndProcessUtil.getList as jest.Mock).mockResolvedValue(mockResult);
    (MappingVehicleUtil.mapVehicleList as jest.Mock).mockReturnValue(['line1', 'line2']);

    registerVehicleList(mockServer);
    const toolHandler = mockTool.mock.calls[0][3];

    const input = {
      page: 1,
      size: 10,
      units: 'metric' as const,
    };

    await toolHandler(input);

    const mapFunction = (FetchAndProcessUtil.getList as jest.Mock).mock.calls[0][0].mapFunction;
    const result = mapFunction(mockVehicle);

    expect(MappingVehicleUtil.mapVehicleList).toHaveBeenCalledWith({
      vehicle: mockVehicle,
      distanceUnit: DistanceUnit.KILOMETER,
    });
    expect(result).toBe('line1\nline2');
  });

  it('should handle errors from FetchAndProcessUtil', async () => {
    const mockError = new Error('API Error');
    (FetchAndProcessUtil.getList as jest.Mock).mockRejectedValue(mockError);

    registerVehicleList(mockServer);
    const toolHandler = mockTool.mock.calls[0][3];

    const input = {
      page: 1,
      size: 10,
      units: 'metric' as const,
    };

    await expect(toolHandler(input)).rejects.toThrow('API Error');
  });
});
