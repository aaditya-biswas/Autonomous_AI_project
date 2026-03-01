import { ComplianceRepository } from '../ports/ComplianceRepository';
import { RouteRepository } from '../ports/RouteRepository';
import { COMPLIANCE_CONSTANTS } from '../domain/Compliance';
import { ShipCompliance } from '../domain/Compliance';

export class ComputeCBUseCase {
  constructor(
    private complianceRepository: ComplianceRepository,
    private routeRepository: RouteRepository
  ) {}

  async execute(shipId: string, year: number): Promise<ShipCompliance> {
    const existing = await this.complianceRepository.findByShipAndYear(shipId, year);
    if (existing) {
      return existing;
    }

    const routes = await this.routeRepository.findAll({ year });
    const shipRoute = routes.find(r => r.routeId === shipId);

    if (!shipRoute) {
      throw new Error(`No route found for ship ${shipId} in year ${year}`);
    }

    const targetIntensity = COMPLIANCE_CONSTANTS.TARGET_INTENSITY_2025;
    const actualIntensity = shipRoute.ghgIntensity;
    const energyInScope = shipRoute.fuelConsumption * COMPLIANCE_CONSTANTS.ENERGY_CONVERSION_FACTOR;
    const cbGco2eq = (targetIntensity - actualIntensity) * energyInScope;

    const compliance = await this.complianceRepository.create({
      shipId,
      year,
      cbGco2eq,
      targetIntensity,
      actualIntensity,
      energyInScope,
    });

    return compliance;
  }
}
