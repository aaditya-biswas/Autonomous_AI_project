import { ComplianceBalance, BankingRequest, BankingResult } from '../domain/Compliance';

export interface ComplianceService {
  getComplianceBalance(shipId: string, year: number): Promise<ComplianceBalance>;
  getAdjustedCB(shipId: string, year: number): Promise<ComplianceBalance>;
  bankSurplus(request: BankingRequest): Promise<BankingResult>;
  applyBanked(request: BankingRequest): Promise<BankingResult>;
}
