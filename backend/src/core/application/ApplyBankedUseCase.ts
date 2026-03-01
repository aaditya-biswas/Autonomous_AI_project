import { BankingRepository } from '../ports/BankingRepository';
import { ComplianceRepository } from '../ports/ComplianceRepository';
import { BankingResult } from '../domain/Banking';

export class ApplyBankedUseCase {
  constructor(
    private bankingRepository: BankingRepository,
    private complianceRepository: ComplianceRepository
  ) {}

  async execute(shipId: string, year: number, amount: number): Promise<BankingResult> {
    const availableBalance = await this.bankingRepository.findAvailableBalance(shipId);

    if (availableBalance <= 0) {
      return {
        success: false,
        message: 'No banked surplus available',
      };
    }

    if (amount > availableBalance) {
      return {
        success: false,
        message: `Amount exceeds available banked balance. Available: ${availableBalance}`,
      };
    }

    const compliance = await this.complianceRepository.findByShipAndYear(shipId, year);
    
    if (!compliance) {
      return {
        success: false,
        message: 'No compliance record found for this ship and year',
      };
    }

    const bankEntries = await this.bankingRepository.findByShipAndYear(shipId, year);
    let remainingAmount = amount;

    for (const entry of bankEntries) {
      if (!entry.isApplied && remainingAmount > 0) {
        const applyAmount = Math.min(entry.amountGco2eq, remainingAmount);
        await this.bankingRepository.markAsApplied(entry.id, new Date());
        remainingAmount -= applyAmount;
      }
    }

    const newCB = compliance.cbGco2eq + amount;
    await this.complianceRepository.update(compliance.id, {
      cbGco2eq: newCB,
    });

    return {
      success: true,
      message: 'Banked surplus applied successfully',
      bankedAmount: amount,
      remainingBalance: newCB,
    };
  }
}
