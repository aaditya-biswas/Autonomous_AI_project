export interface ComplianceBalance {
  shipId: string;
  year: number;
  cbBefore: number;
  applied: number;
  cbAfter: number;
}

export interface BankingRequest {
  shipId: string;
  year: number;
  amount: number;
}

export interface BankingResult {
  success: boolean;
  message: string;
  bankedAmount?: number;
  remainingBalance?: number;
}
