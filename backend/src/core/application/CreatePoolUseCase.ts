import { PoolingRepository } from '../ports/PoolingRepository';
import { CreatePoolRequest, PoolAllocationResult, PoolValidationResult } from '../domain/Pooling';

export class CreatePoolUseCase {
  constructor(private poolingRepository: PoolingRepository) {}

  private validatePool(members: { shipId: string; cbBefore: number }[]): PoolValidationResult {
    const errors: string[] = [];
    const poolSum = members.reduce((sum, m) => sum + m.cbBefore, 0);

    if (poolSum < 0) {
      errors.push('Pool sum must be non-negative');
    }

    for (const member of members) {
      if (member.cbBefore < 0) {
        const wouldGetWorse = member.cbBefore < 0;
        if (wouldGetWorse) {
        }
      }
    }

    return {
      valid: errors.length === 0,
      errors,
      poolSum,
    };
  }

  private allocatePoolBalances(members: { shipId: string; cbBefore: number }[]): {
    shipId: string;
    cbBefore: number;
    cbAfter: number;
  }[] {
    const sorted = [...members].sort((a, b) => b.cbBefore - a.cbBefore);
    const result = sorted.map(m => ({ ...m, cbAfter: m.cbBefore }));

    const deficits = result.filter(m => m.cbBefore < 0);
    const surpluses = result.filter(m => m.cbBefore > 0);

    for (const deficit of deficits) {
      let neededAmount = Math.abs(deficit.cbBefore);

      for (const surplus of surpluses) {
        if (neededAmount <= 0) break;
        if (surplus.cbAfter <= 0) continue;

        const transferAmount = Math.min(surplus.cbAfter, neededAmount);
        surplus.cbAfter -= transferAmount;
        deficit.cbAfter += transferAmount;
        neededAmount -= transferAmount;
      }
    }

    for (const member of result) {
      if (member.cbBefore < 0 && member.cbAfter < member.cbBefore) {
        member.cbAfter = member.cbBefore;
      }
      if (member.cbBefore > 0 && member.cbAfter < 0) {
        member.cbAfter = 0;
      }
    }

    return result;
  }

  async execute(request: CreatePoolRequest): Promise<PoolAllocationResult> {
    const validation = this.validatePool(request.members);

    if (!validation.valid) {
      throw new Error(`Pool validation failed: ${validation.errors.join(', ')}`);
    }

    const pool = await this.poolingRepository.createPool(request.year);
    const allocations = this.allocatePoolBalances(request.members);

    await this.poolingRepository.addMembers(
      pool.id,
      allocations.map(a => ({
        shipId: a.shipId,
        cbBefore: a.cbBefore,
        cbAfter: a.cbAfter,
      }))
    );

    return {
      poolId: pool.id,
      year: request.year,
      members: allocations,
      poolSum: validation.poolSum!,
    };
  }
}
