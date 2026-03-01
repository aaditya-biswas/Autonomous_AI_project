export interface BankEntry {
  id: number;
  shipId: string;
  year: number;
  amountGco2eq: number;
  bankedAt?: Date;
  appliedAt?: Date | null;
  isApplied: boolean;
}

export type CreateBankEntryDTO = Omit<BankEntry, 'id' | 'bankedAt' | 'appliedAt' | 'isApplied'>;

export interface BankSurplusRequest {
  shipId: string;
  year: number;
  amount: number;
}

export interface ApplyBankedRequest {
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
