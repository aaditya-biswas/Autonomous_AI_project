import { ComputeCBUseCase } from './ComputeCBUseCase';
import { ComplianceRepository } from '../ports/ComplianceRepository';
import { RouteRepository } from '../ports/RouteRepository';
import { COMPLIANCE_CONSTANTS } from '../domain/Compliance';

describe('ComputeCBUseCase', () => {
  let mockComplianceRepository: jest.Mocked<ComplianceRepository>;
  let mockRouteRepository: jest.Mocked<RouteRepository>;
  let useCase: ComputeCBUseCase;

  beforeEach(() => {
    mockComplianceRepository = {
      findByShipAndYear: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    };
    mockRouteRepository = {
      findAll: jest.fn(),
      findById: jest.fn(),
      findByRouteId: jest.fn(),
      findBaseline: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      setBaseline: jest.fn(),
    };
    useCase = new ComputeCBUseCase(mockComplianceRepository, mockRouteRepository);
  });

  it('should compute CB correctly for compliant ship', async () => {
    const route = {
      id: 1,
      routeId: 'R001',
      vesselType: 'Container',
      fuelType: 'LNG',
      year: 2025,
      ghgIntensity: 88.0,
      fuelConsumption: 5000,
      distance: 12000,
      totalEmissions: 4500,
      isBaseline: false,
    };

    mockComplianceRepository.findByShipAndYear.mockResolvedValue(null);
    mockRouteRepository.findAll.mockResolvedValue([route]);

    const expectedEnergy = 5000 * COMPLIANCE_CONSTANTS.ENERGY_CONVERSION_FACTOR;
    const expectedCB = (COMPLIANCE_CONSTANTS.TARGET_INTENSITY_2025 - 88.0) * expectedEnergy;

    mockComplianceRepository.create.mockResolvedValue({
      id: 1,
      shipId: 'R001',
      year: 2025,
      cbGco2eq: expectedCB,
      targetIntensity: COMPLIANCE_CONSTANTS.TARGET_INTENSITY_2025,
      actualIntensity: 88.0,
      energyInScope: expectedEnergy,
    });

    const result = await useCase.execute('R001', 2025);

    expect(result.cbGco2eq).toBeGreaterThan(0);
    expect(mockComplianceRepository.create).toHaveBeenCalled();
  });
});
