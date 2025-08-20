import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { operatorQuery } from '../../../../constants';
import { FetchAndProcessUtil, MappingOperatorUtil } from '../../../../utils';
import { registerOperatorById } from '../operator-by-id';

jest.mock('../../../../utils', () => ({
  FetchAndProcessUtil: {
    getItem: jest.fn(),
  },
  MappingOperatorUtil: {
    mapOperator: jest.fn(),
  },
}));

describe('registerOperatorById', () => {
  let mockServer: jest.Mocked<McpServer>;
  let toolHandler: jest.Mock;

  beforeEach(() => {
    toolHandler = jest.fn();
    mockServer = {
      tool: jest.fn().mockImplementation((name, description, schema, handler) => {
        toolHandler.mockImplementation(handler);
      }),
    } as any;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should register the operator_by_id tool with correct parameters', () => {
    registerOperatorById(mockServer);

    expect(mockServer.tool).toHaveBeenCalledWith(
      'operator_by_id',
      'Retrieves full details of a charging station operator (charge point operator or CPO) by its ID from the Chargetrip API.',
      expect.objectContaining({
        id: expect.any(Object),
      }),
      expect.any(Function),
    );
  });

  it('should call FetchAndProcessUtil.getItem with correct parameters when tool is executed', async () => {
    const mockResult = { success: true, data: 'operator data' };
    (FetchAndProcessUtil.getItem as jest.Mock).mockResolvedValue(mockResult);
    (MappingOperatorUtil.mapOperator as jest.Mock).mockReturnValue(['mapped operator']);

    registerOperatorById(mockServer);

    const input = { id: 'operator-123' };
    const result = await toolHandler(input);

    expect(FetchAndProcessUtil.getItem).toHaveBeenCalledWith({
      itemName: 'operator',
      query: operatorQuery,
      variables: { id: 'operator-123' },
      mapFunction: expect.any(Function),
    });
    expect(result).toBe(mockResult);
  });

  it('should handle missing id parameter', async () => {
    const mockResult = { success: false, error: 'ID required' };
    (FetchAndProcessUtil.getItem as jest.Mock).mockResolvedValue(mockResult);

    registerOperatorById(mockServer);

    const input = {};
    const result = await toolHandler(input);

    expect(FetchAndProcessUtil.getItem).toHaveBeenCalledWith({
      itemName: 'operator',
      query: operatorQuery,
      variables: { id: undefined },
      mapFunction: expect.any(Function),
    });
    expect(result).toBe(mockResult);
  });

  it('should handle empty string id parameter', async () => {
    const mockResult = { success: true, data: 'operator data' };
    (FetchAndProcessUtil.getItem as jest.Mock).mockResolvedValue(mockResult);

    registerOperatorById(mockServer);

    const input = { id: '' };
    const result = await toolHandler(input);

    expect(FetchAndProcessUtil.getItem).toHaveBeenCalledWith({
      itemName: 'operator',
      query: operatorQuery,
      variables: { id: '' },
      mapFunction: expect.any(Function),
    });
    expect(result).toBe(mockResult);
  });

  it('should apply mapFunction correctly when provided to FetchAndProcessUtil.getItem', () => {
    registerOperatorById(mockServer);
    toolHandler({ id: 'test-id' });

    const getItemCall = (FetchAndProcessUtil.getItem as jest.Mock).mock.calls[0][0];
    const mapFunction = getItemCall.mapFunction;

    const mockOperator = { id: 'test-operator' };
    (MappingOperatorUtil.mapOperator as jest.Mock).mockReturnValue(['line1', 'line2']);

    const result = mapFunction(mockOperator);

    expect(MappingOperatorUtil.mapOperator).toHaveBeenCalledWith({ operator: mockOperator });
    expect(result).toBe('line1\nline2');
  });

  it('should handle errors from FetchAndProcessUtil.getItem', async () => {
    const mockError = new Error('API Error');
    (FetchAndProcessUtil.getItem as jest.Mock).mockRejectedValue(mockError);

    registerOperatorById(mockServer);

    const input = { id: 'operator-123' };

    await expect(toolHandler(input)).rejects.toThrow('API Error');
  });
});
