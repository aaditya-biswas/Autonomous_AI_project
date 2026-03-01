import { ComputeComparisonUseCase } from './ComputeComparisonUseCase';
import { RouteRepository } from '../ports/RouteRepository';
import { Route } from '../domain/Route';

describe('ComputeComparisonUseCase', () => {
  let mockRouteRepository: jest.Mocked<RouteRepository>;
  let useCase: ComputeComparisonUseCase;

  beforeEach(() => {
    mockRouteRepository = {
      findAll: jest.fn(),
      findById: jest.fn(),
      findByRouteId: jest.fn(),
      findBaseline: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      setBaseline: jest.fn(),
    };
    useCase = new ComputeComparisonUseCase(mockRouteRepository);
  });

  it('should compute comparisons correctly', async () => {
    const baseline: Route = {
      id: 1,
      routeId: 'R001',
      vesselType: 'Container',
      fuelType: 'HFO',
      year: 2024,
      ghgIntensity: 91.0,
      fuelConsumption: 5000,
      distance: 12000,
      totalEmissions: 4500,
      isBaseline: true,
    };

    const comparison: Route = {
      id: 2,
      routeId: 'R002',
      vesselType: 'BulkCarrier',
      fuelType: 'LNG',
      year: 2024,
      ghgIntensity: 88.0,
      fuelConsumption: 4800,
      distance: 11500,
      totalEmissions: 4200,
      isBaseline: false,
    };

    mockRouteRepository.findBaseline.mockResolvedValue(baseline);
    mockRouteRepository.findAll.mockResolvedValue([baseline, comparison]);

    const result = await useCase.execute();

    expect(result).toHaveLength(1);
    expect(result[0].baseline).toEqual(baseline);
    expect(result[0].comparison).toEqual(comparison);
    expect(result[0].percentDiff).toBeCloseTo(-3.2967, 2);
    expect(result[0].compliant).toBe(true);
  });

  it('should throw error when no baseline found', async () => {
    mockRouteRepository.findBaseline.mockResolvedValue(null);

    await expect(useCase.execute()).rejects.toThrow('No baseline route found');
  });
});
