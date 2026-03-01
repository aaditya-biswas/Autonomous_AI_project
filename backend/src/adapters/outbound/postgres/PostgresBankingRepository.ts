import { BankingRepository } from '../../../core/ports/BankingRepository';
import { BankEntry, CreateBankEntryDTO } from '../../../core/domain/Banking';
import { pool } from '../../../infrastructure/db/connection';

export class PostgresBankingRepository implements BankingRepository {
  async findByShipAndYear(shipId: string, year: number): Promise<BankEntry[]> {
    const result = await pool.query(
      'SELECT * FROM bank_entries WHERE ship_id = $1 AND year = $2 ORDER BY banked_at DESC',
      [shipId, year]
    );
    return result.rows.map(this.mapToBankEntry);
  }

  async findAvailableBalance(shipId: string): Promise<number> {
    const result = await pool.query(
      'SELECT COALESCE(SUM(amount_gco2eq), 0) as balance FROM bank_entries WHERE ship_id = $1 AND is_applied = false',
      [shipId]
    );
    return parseFloat(result.rows[0].balance);
  }

  async create(entry: CreateBankEntryDTO): Promise<BankEntry> {
    const result = await pool.query(
      `INSERT INTO bank_entries (ship_id, year, amount_gco2eq)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [entry.shipId, entry.year, entry.amountGco2eq]
    );
    return this.mapToBankEntry(result.rows[0]);
  }

  async markAsApplied(id: number, appliedAt: Date): Promise<BankEntry> {
    const result = await pool.query(
      'UPDATE bank_entries SET is_applied = true, applied_at = $1 WHERE id = $2 RETURNING *',
      [appliedAt, id]
    );
    return this.mapToBankEntry(result.rows[0]);
  }

  private mapToBankEntry(row: any): BankEntry {
    return {
      id: row.id,
      shipId: row.ship_id,
      year: row.year,
      amountGco2eq: parseFloat(row.amount_gco2eq),
      isApplied: row.is_applied,
      bankedAt: row.banked_at,
      appliedAt: row.applied_at,
    };
  }
}
