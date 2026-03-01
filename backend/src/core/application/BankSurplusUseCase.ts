import { BankingRepository } from '../ports/BankingRepository';
import { ComplianceRepository } from '../ports/ComplianceRepository';
import { BankingResult } from '../domain/Banking';

export class BankSurplusUseCase {
  constructor(
    private bankingRepository: BankingRepository,
    private complianceRepository: ComplianceRepository
  ) {}

  async execute(shipId: string, year: number, amount: number): Promise<BankingResult> {
    const compliance = await this.complianceRepository.findByShipAndYear(shipId, year);
    
    if (!compliance) {
      return {
        success: false,
        message: 'No compliance record found for this ship and year',
      };
    }

    if (compliance.cbGco2eq <= 0) {
      return {
        success: false,
        message: 'Cannot bank negative or zero compliance balance',
      };
    }

    if (amount > compliance.cbGco2eq) {
      return {
        success: false,
        message: `Amount exceeds available surplus. Available: ${compliance.cbGco2eq}`,
      };
    }

    await this.bankingRepository.create({
      shipId,
      year,
      amountGco2eq: amount,
    });

    const newCB = compliance.cbGco2eq - amount;
    await this.complianceRepository.update(compliance.id, {
      cbGco2eq: newCB,
    });

    return {
      success: true,
      message: 'Surplus banked successfully',
      bankedAmount: amount,
      remainingBalance: newCB,
    };
  }
}
