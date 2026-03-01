import { Request, Response } from 'express';
import { PoolingRepository } from '../../../core/ports/PoolingRepository';
import { CreatePoolUseCase } from '../../../core/application/CreatePoolUseCase';

export class PoolingController {
  constructor(private poolingRepository: PoolingRepository) {}

  async createPool(req: Request, res: Response): Promise<void> {
    try {
      const { year, members } = req.body;

      if (!year || !members || !Array.isArray(members)) {
        res.status(400).json({ error: 'year and members array are required' });
        return;
      }

      const useCase = new CreatePoolUseCase(this.poolingRepository);
      const result = await useCase.execute({ year, members });

      res.json(result);
    } catch (error) {
      console.error('Error creating pool:', error);
      res.status(400).json({ error: error instanceof Error ? error.message : 'Failed to create pool' });
    }
  }

  async getPoolsByYear(req: Request, res: Response): Promise<void> {
    try {
      const { year } = req.query;

      if (!year) {
        res.status(400).json({ error: 'year is required' });
        return;
      }

      const pools = await this.poolingRepository.findPoolsByYear(parseInt(year as string));
      res.json(pools);
    } catch (error) {
      console.error('Error fetching pools:', error);
      res.status(500).json({ error: 'Failed to fetch pools' });
    }
  }

  async getPoolMembers(req: Request, res: Response): Promise<void> {
    try {
      const { poolId } = req.params;

      const members = await this.poolingRepository.findMembersByPool(parseInt(poolId));
      res.json(members);
    } catch (error) {
      console.error('Error fetching pool members:', error);
      res.status(500).json({ error: 'Failed to fetch pool members' });
    }
  }
}
