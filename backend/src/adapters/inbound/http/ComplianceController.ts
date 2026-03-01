import { Request, Response } from 'express';
import { ComplianceRepository } from '../../../core/ports/ComplianceRepository';
import { RouteRepository } from '../../../core/ports/RouteRepository';
import { BankingRepository } from '../../../core/ports/BankingRepository';
import { ComputeCBUseCase } from '../../../core/application/ComputeCBUseCase';

export class ComplianceController {
  constructor(
    private complianceRepository: ComplianceRepository,
    private routeRepository: RouteRepository,
    private bankingRepository: BankingRepository
  ) {}

  async getComplianceBalance(req: Request, res: Response): Promise<void> {
    try {
      const { shipId, year } = req.query;

      if (!shipId || !year) {
        res.status(400).json({ error: 'shipId and year are required' });
        return;
      }

      const useCase = new ComputeCBUseCase(this.complianceRepository, this.routeRepository);
      const compliance = await useCase.execute(shipId as string, parseInt(year as string));

      res.json({
        shipId: compliance.shipId,
        year: compliance.year,
        cbBefore: compliance.cbGco2eq,
        applied: 0,
        cbAfter: compliance.cbGco2eq,
      });
    } catch (error) {
      console.error('Error fetching compliance balance:', error);
      res.status(500).json({ error: 'Failed to fetch compliance balance' });
    }
  }

  async getAdjustedCB(req: Request, res: Response): Promise<void> {
    try {
      const { shipId, year } = req.query;

      if (!shipId || !year) {
        res.status(400).json({ error: 'shipId and year are required' });
        return;
      }

      const compliance = await this.complianceRepository.findByShipAndYear(
        shipId as string,
        parseInt(year as string)
      );

      if (!compliance) {
        res.status(404).json({ error: 'Compliance record not found' });
        return;
      }

      const bankEntries = await this.bankingRepository.findByShipAndYear(
        shipId as string,
        parseInt(year as string)
      );

      const appliedAmount = bankEntries
        .filter(e => e.isApplied)
        .reduce((sum, e) => sum + e.amountGco2eq, 0);

      res.json({
        shipId: compliance.shipId,
        year: compliance.year,
        cbBefore: compliance.cbGco2eq,
        applied: appliedAmount,
        cbAfter: compliance.cbGco2eq + appliedAmount,
      });
    } catch (error) {
      console.error('Error fetching adjusted CB:', error);
      res.status(500).json({ error: 'Failed to fetch adjusted CB' });
    }
  }
}
