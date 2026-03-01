import { Request, Response } from 'express';
import { RouteRepository } from '../../../core/ports/RouteRepository';
import { ComputeComparisonUseCase } from '../../../core/application/ComputeComparisonUseCase';

export class RouteController {
  constructor(private routeRepository: RouteRepository) {}

  async getAllRoutes(req: Request, res: Response): Promise<void> {
    try {
      const { vesselType, fuelType, year } = req.query;
      const filters = {
        vesselType: vesselType as string,
        fuelType: fuelType as string,
        year: year ? parseInt(year as string) : undefined,
      };

      const routes = await this.routeRepository.findAll(filters);
      res.json(routes);
    } catch (error) {
      console.error('Error fetching routes:', error);
      res.status(500).json({ error: 'Failed to fetch routes' });
    }
  }

  async setBaseline(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const route = await this.routeRepository.setBaseline(parseInt(id));
      res.json(route);
    } catch (error) {
      console.error('Error setting baseline:', error);
      res.status(500).json({ error: 'Failed to set baseline' });
    }
  }

  async getComparison(req: Request, res: Response): Promise<void> {
    try {
      const useCase = new ComputeComparisonUseCase(this.routeRepository);
      const comparisons = await useCase.execute();
      res.json(comparisons);
    } catch (error) {
      console.error('Error computing comparison:', error);
      res.status(500).json({ error: 'Failed to compute comparison' });
    }
  }
}
