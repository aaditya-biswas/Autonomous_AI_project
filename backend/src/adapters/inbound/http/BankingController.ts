import { Request, Response } from 'express';
import { BankingRepository } from '../../../core/ports/BankingRepository';
import { ComplianceRepository } from '../../../core/ports/ComplianceRepository';
import { BankSurplusUseCase } from '../../../core/application/BankSurplusUseCase';
import { ApplyBankedUseCase } from '../../../core/application/ApplyBankedUseCase';

export class BankingController {
  constructor(
    private bankingRepository: BankingRepository,
    private complianceRepository: ComplianceRepository
  ) {}

  async getBankRecords(req: Request, res: Response): Promise<void> {
    try {
      const { shipId, year } = req.query;

      if (!shipId || !year) {
        res.status(400).json({ error: 'shipId and year are required' });
        return;
      }

      const records = await this.bankingRepository.findByShipAndYear(
        shipId as string,
        parseInt(year as string)
      );

      res.json(records);
    } catch (error) {
      console.error('Error fetching bank records:', error);
      res.status(500).json({ error: 'Failed to fetch bank records' });
    }
  }

  async bankSurplus(req: Request, res: Response): Promise<void> {
    try {
      const { shipId, year, amount } = req.body;

      if (!shipId || !year || amount === undefined) {
        res.status(400).json({ error: 'shipId, year, and amount are required' });
        return;
      }

      const useCase = new BankSurplusUseCase(this.bankingRepository, this.complianceRepository);
      const result = await useCase.execute(shipId, year, amount);

      if (!result.success) {
        res.status(400).json(result);
        return;
      }

      res.json(result);
    } catch (error) {
      console.error('Error banking surplus:', error);
      res.status(500).json({ error: 'Failed to bank surplus' });
    }
  }

  async applyBanked(req: Request, res: Response): Promise<void> {
    try {
      const { shipId, year, amount } = req.body;

      if (!shipId || !year || amount === undefined) {
        res.status(400).json({ error: 'shipId, year, and amount are required' });
        return;
      }

      const useCase = new ApplyBankedUseCase(this.bankingRepository, this.complianceRepository);
      const result = await useCase.execute(shipId, year, amount);

      if (!result.success) {
        res.status(400).json(result);
        return;
      }

      res.json(result);
    } catch (error) {
      console.error('Error applying banked surplus:', error);
      res.status(500).json({ error: 'Failed to apply banked surplus' });
    }
  }
}
