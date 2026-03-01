import { CreatePoolUseCase } from './CreatePoolUseCase';
import { PoolingRepository } from '../ports/PoolingRepository';

describe('CreatePoolUseCase', () => {
  let mockPoolingRepository: jest.Mocked<PoolingRepository>;
  let useCase: CreatePoolUseCase;

  beforeEach(() => {
    mockPoolingRepository = {
      createPool: jest.fn(),
      addMembers: jest.fn(),
      findPoolsByYear: jest.fn(),
      findMembersByPool: jest.fn(),
    };
    useCase = new CreatePoolUseCase(mockPoolingRepository);
  });

  it('should create pool with valid members', async () => {
    const request = {
      year: 2025,
      members: [
        { shipId: 'S001', cbBefore: 1000 },
        { shipId: 'S002', cbBefore: -500 },
      ],
    };

    mockPoolingRepository.createPool.mockResolvedValue({
      id: 1,
      year: 2025,
    });

    mockPoolingRepository.addMembers.mockResolvedValue([]);

    const result = await useCase.execute(request);

    expect(result.poolId).toBe(1);
    expect(result.poolSum).toBe(500);
    expect(result.members).toHaveLength(2);
  });

  it('should reject pool with negative sum', async () => {
    const request = {
      year: 2025,
      members: [
        { shipId: 'S001', cbBefore: -1000 },
        { shipId: 'S002', cbBefore: -500 },
      ],
    };

    await expect(useCase.execute(request)).rejects.toThrow('Pool validation failed');
  });
});
