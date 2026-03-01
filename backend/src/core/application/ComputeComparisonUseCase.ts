import { RouteRepository } from '../ports/RouteRepository';
import { RouteComparison } from '../domain/Route';
import { COMPLIANCE_CONSTANTS } from '../domain/Compliance';

export class ComputeComparisonUseCase {
  constructor(private routeRepository: RouteRepository) {}

  async execute(): Promise<RouteComparison[]> {
    const baseline = await this.routeRepository.findBaseline();
    if (!baseline) {
      throw new Error('No baseline route found');
    }

    const allRoutes = await this.routeRepository.findAll();
    const comparisons: RouteComparison[] = [];

    for (const route of allRoutes) {
      if (route.id === baseline.id) continue;

      const percentDiff = ((route.ghgIntensity / baseline.ghgIntensity) - 1) * 100;
      const compliant = route.ghgIntensity <= COMPLIANCE_CONSTANTS.TARGET_INTENSITY_2025;

      comparisons.push({
        baseline,
        comparison: route,
        percentDiff,
        compliant,
        target: COMPLIANCE_CONSTANTS.TARGET_INTENSITY_2025,
      });
    }

    return comparisons;
  }
}
