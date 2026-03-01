import { BankEntry, CreateBankEntryDTO } from '../domain/Banking';

export interface BankingRepository {
  findByShipAndYear(shipId: string, year: number): Promise<BankEntry[]>;
  findAvailableBalance(shipId: string): Promise<number>;
  create(entry: CreateBankEntryDTO): Promise<BankEntry>;
  markAsApplied(id: number, appliedAt: Date): Promise<BankEntry>;
}
