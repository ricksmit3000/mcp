import {
  AccelerationUnit,
  DistanceUnit,
  MeasurementUnit,
  SpeedUnit,
  Vehicle,
  VehicleAvailabilityStatus,
  VehicleDrivetrainType,
  VehicleImageType,
  VehiclePurpose,
  VehicleType,
  WeightUnit,
} from '@chargetrip/types';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { vehicleQuery } from '../../../../constants';
import { FetchAndProcessUtil, MappingVehicleUtil } from '../../../../utils';
import { registerVehicleById } from '../vehicle-by-id';

jest.mock('../../../../utils');
jest.mock('../../../../constants');

const mockFetchAndProcessUtil = FetchAndProcessUtil as jest.Mocked<typeof FetchAndProcessUtil>;
const mockMappingVehicleUtil = MappingVehicleUtil as jest.Mocked<typeof MappingVehicleUtil>;

describe('registerVehicleById', () => {
  let mockServer: jest.Mocked<McpServer>;
  let toolHandler: (input: any) => Promise<CallToolResult>;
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
    mockServer = {
      tool: jest.fn(),
    } as any;

    registerVehicleById(mockServer);
    toolHandler = (mockServer.tool as jest.Mock).mock.calls[0][3];
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should register the vehicle_by_id tool with correct parameters', () => {
    expect(mockServer.tool).toHaveBeenCalledWith(
      'vehicle_by_id',
      'Retrieves full details of a vehicle by its ID from the Chargetrip API.',
      expect.anything(),
      expect.any(Function),
    );
  });

  it('should handle metric units correctly', async () => {
    const mockResult = { content: [{ type: 'text', text: 'Vehicle data' }] };
    // @ts-ignore: Ignoring type errors for testing purposes
    mockFetchAndProcessUtil.getItem.mockResolvedValue(mockResult);
    mockMappingVehicleUtil.mapVehicle.mockReturnValue(['mapped vehicle data']);

    const input = {
      id: 'vehicle123',
      country: 'DE',
      units: 'metric',
    };

    await toolHandler(input);

    expect(mockFetchAndProcessUtil.getItem).toHaveBeenCalledWith({
      itemName: 'vehicle',
      query: vehicleQuery,
      variables: {
        id: 'vehicle123',
        country: 'DE',
        distanceUnit: DistanceUnit.KILOMETER,
        measurementUnit: MeasurementUnit.MILLIMETER,
        weightUnit: WeightUnit.KILOGRAM,
        accelerationUnit: AccelerationUnit.SECONDS_TO_100_KILOMETERS_PER_HOUR,
        speedUnit: SpeedUnit.KILOMETERS_PER_HOUR,
      },
      mapFunction: expect.any(Function),
    });
  });

  it('should handle imperial units correctly', async () => {
    const mockResult = { content: [{ type: 'text', text: 'Vehicle data' }] };
    // @ts-ignore: Ignoring type errors for testing purposes
    mockFetchAndProcessUtil.getItem.mockResolvedValue(mockResult);
    mockMappingVehicleUtil.mapVehicle.mockReturnValue(['mapped vehicle data']);

    const input = {
      id: 'vehicle456',
      country: 'US',
      units: 'imperial',
    };

    await toolHandler(input);

    expect(mockFetchAndProcessUtil.getItem).toHaveBeenCalledWith({
      itemName: 'vehicle',
      query: vehicleQuery,
      variables: {
        id: 'vehicle456',
        country: 'US',
        distanceUnit: DistanceUnit.MILE,
        measurementUnit: MeasurementUnit.INCH,
        weightUnit: WeightUnit.POUND,
        accelerationUnit: AccelerationUnit.SECONDS_TO_60_MILES_PER_HOUR,
        speedUnit: SpeedUnit.MILES_PER_HOUR,
      },
      mapFunction: expect.any(Function),
    });
  });

  it('should handle input without optional country parameter', async () => {
    const mockResult = { content: [{ type: 'text', text: 'Vehicle data' }] };
    // @ts-ignore: Ignoring type errors for testing purposes
    mockFetchAndProcessUtil.getItem.mockResolvedValue(mockResult);
    mockMappingVehicleUtil.mapVehicle.mockReturnValue(['mapped vehicle data']);

    const input = {
      id: 'vehicle789',
      units: 'metric',
    };

    await toolHandler(input);

    expect(mockFetchAndProcessUtil.getItem).toHaveBeenCalledWith({
      itemName: 'vehicle',
      query: vehicleQuery,
      variables: {
        id: 'vehicle789',
        country: undefined,
        distanceUnit: DistanceUnit.KILOMETER,
        measurementUnit: MeasurementUnit.MILLIMETER,
        weightUnit: WeightUnit.KILOGRAM,
        accelerationUnit: AccelerationUnit.SECONDS_TO_100_KILOMETERS_PER_HOUR,
        speedUnit: SpeedUnit.KILOMETERS_PER_HOUR,
      },
      mapFunction: expect.any(Function),
    });
  });

  it('should apply mapFunction correctly', async () => {
    const mockMappedData = ['line1', 'line2', 'line3'];

    mockMappingVehicleUtil.mapVehicle.mockReturnValue(mockMappedData);
    mockFetchAndProcessUtil.getItem.mockImplementation(({ mapFunction }) => {
      const result = mapFunction(mockVehicle);
      return Promise.resolve({ content: [{ type: 'text', text: result }] });
    });

    const input = {
      id: 'vehicle123',
      units: 'metric',
    };

    await toolHandler(input);

    expect(mockMappingVehicleUtil.mapVehicle).toHaveBeenCalledWith({
      vehicle: mockVehicle,
      distanceUnit: DistanceUnit.KILOMETER,
      measurementUnit: MeasurementUnit.MILLIMETER,
      weightUnit: WeightUnit.KILOGRAM,
      accelerationUnit: AccelerationUnit.SECONDS_TO_100_KILOMETERS_PER_HOUR,
      speedUnit: SpeedUnit.KILOMETERS_PER_HOUR,
    });
  });

  it('should return the result from FetchAndProcessUtil.getItem', async () => {
    const mockResult = { content: [{ type: 'text', text: 'Vehicle data' }] };
    // @ts-ignore: Ignoring type errors for testing purposes
    mockFetchAndProcessUtil.getItem.mockResolvedValue(mockResult);
    mockMappingVehicleUtil.mapVehicle.mockReturnValue(['mapped data']);

    const input = {
      id: 'vehicle123',
      units: 'metric',
    };

    const result = await toolHandler(input);

    expect(result).toEqual(mockResult);
  });

  it('should propagate errors from FetchAndProcessUtil.getItem', async () => {
    const mockError = new Error('Fetch failed');
    mockFetchAndProcessUtil.getItem.mockRejectedValue(mockError);

    const input = {
      id: 'vehicle123',
      units: 'metric',
    };

    await expect(toolHandler(input)).rejects.toThrow('Fetch failed');
  });
});
