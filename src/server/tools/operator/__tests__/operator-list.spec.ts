import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { operatorListQuery } from '../../../../constants';
import { FetchAndProcessUtil, MappingOperatorUtil } from '../../../../utils';
import { registerOperatorList } from '../operator-list';

jest.mock('../../../../utils', () => ({
  FetchAndProcessUtil: {
    getList: jest.fn(),
  },
  MappingOperatorUtil: {
    mapOperatorList: jest.fn(),
  },
}));

describe('registerOperatorList', () => {
  let mockServer: jest.Mocked<McpServer>;
  let toolHandler: (input: any) => Promise<CallToolResult>;

  beforeEach(() => {
    mockServer = {
      tool: jest.fn(),
    } as any;

    registerOperatorList(mockServer);
    toolHandler = (mockServer.tool as jest.Mock).mock.calls[0][3];
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should register the operator_list tool with correct name and description', () => {
    expect(mockServer.tool).toHaveBeenCalledTimes(1);
    expect(mockServer.tool).toHaveBeenCalledWith(
      'operator_list',
      'Retrieves a list of charging station operators (charge point operator or CPO) from the Chargetrip API.',
      expect.any(Object),
      expect.any(Function),
    );
  });

  it('should call FetchAndProcessUtil.getList with correct parameters', async () => {
    const mockResult: CallToolResult = { content: [{ type: 'text', text: 'test result' }] };
    (FetchAndProcessUtil.getList as jest.Mock).mockResolvedValue(mockResult);

    const input = {
      search: 'Tesla',
      page: 1,
      size: 10,
      filter: {
        countries: ['DE', 'US'],
        ranking_levels: {
          high: ['DE'],
        },
        excluded_countries: ['FR'],
      },
    };

    await toolHandler(input);

    expect(FetchAndProcessUtil.getList).toHaveBeenCalledWith({
      query: operatorListQuery,
      variables: {
        size: 10,
        page: 1,
        search: 'Tesla',
        filter: {
          countries: ['DE', 'US'],
          ranking_levels: {
            high: ['DE'],
          },
          excluded_countries: ['FR'],
        },
      },
      mapFunction: expect.any(Function),
    });
  });

  it('should handle input with minimal required parameters', async () => {
    const mockResult: CallToolResult = { content: [{ type: 'text', text: 'test result' }] };
    (FetchAndProcessUtil.getList as jest.Mock).mockResolvedValue(mockResult);

    const input = {
      page: 1,
      size: 5,
    };

    await toolHandler(input);

    expect(FetchAndProcessUtil.getList).toHaveBeenCalledWith({
      query: operatorListQuery,
      variables: {
        size: 5,
        page: 1,
        search: undefined,
        filter: undefined,
      },
      mapFunction: expect.any(Function),
    });
  });

  it('should use MappingOperatorUtil.mapOperatorList in the mapFunction', async () => {
    const mockResult: CallToolResult = { content: [{ type: 'text', text: 'mapped result' }] };
    (FetchAndProcessUtil.getList as jest.Mock).mockResolvedValue(mockResult);
    (MappingOperatorUtil.mapOperatorList as jest.Mock).mockReturnValue(['mapped operator']);

    const input = { page: 1, size: 10 };

    await toolHandler(input);

    const mapFunction = (FetchAndProcessUtil.getList as jest.Mock).mock.calls[0][0].mapFunction;
    const mockOperator = { id: '1', name: 'Test Operator' };

    const result = mapFunction(mockOperator);

    expect(MappingOperatorUtil.mapOperatorList).toHaveBeenCalledWith({ operator: mockOperator });
    expect(result).toBe('mapped operator');
  });

  it('should return the result from FetchAndProcessUtil.getList', async () => {
    const mockResult: CallToolResult = { content: [{ type: 'text', text: 'expected result' }] };
    (FetchAndProcessUtil.getList as jest.Mock).mockResolvedValue(mockResult);

    const input = { page: 1, size: 10 };
    const result = await toolHandler(input);

    expect(result).toBe(mockResult);
  });

  it('should handle filter with only countries', async () => {
    const mockResult: CallToolResult = { content: [{ type: 'text', text: 'test result' }] };
    (FetchAndProcessUtil.getList as jest.Mock).mockResolvedValue(mockResult);

    const input = {
      page: 1,
      size: 10,
      filter: {
        countries: ['NL', 'BE'],
      },
    };

    await toolHandler(input);

    expect(FetchAndProcessUtil.getList).toHaveBeenCalledWith({
      query: operatorListQuery,
      variables: {
        size: 10,
        page: 1,
        search: undefined,
        filter: {
          countries: ['NL', 'BE'],
        },
      },
      mapFunction: expect.any(Function),
    });
  });

  it('should handle filter with ranking levels', async () => {
    const mockResult: CallToolResult = { content: [{ type: 'text', text: 'test result' }] };
    (FetchAndProcessUtil.getList as jest.Mock).mockResolvedValue(mockResult);

    const input = {
      page: 1,
      size: 10,
      filter: {
        ranking_levels: {
          low: ['IT'],
          medium: ['ES'],
          high: ['FR'],
        },
      },
    };

    await toolHandler(input);

    expect(FetchAndProcessUtil.getList).toHaveBeenCalledWith({
      query: operatorListQuery,
      variables: {
        size: 10,
        page: 1,
        search: undefined,
        filter: {
          ranking_levels: {
            low: ['IT'],
            medium: ['ES'],
            high: ['FR'],
          },
        },
      },
      mapFunction: expect.any(Function),
    });
  });
});
