import { PoolingRepository } from '../../../core/ports/PoolingRepository';
import { Pool, PoolMember } from '../../../core/domain/Pooling';
import { pool } from '../../../infrastructure/db/connection';

export class PostgresPoolingRepository implements PoolingRepository {
  async createPool(year: number): Promise<Pool> {
    const result = await pool.query(
      'INSERT INTO pools (year) VALUES ($1) RETURNING *',
      [year]
    );
    return this.mapToPool(result.rows[0]);
  }

  async addMembers(poolId: number, members: Omit<PoolMember, 'id' | 'poolId' | 'createdAt'>[]): Promise<PoolMember[]> {
    const results: PoolMember[] = [];

    for (const member of members) {
      const result = await pool.query(
        'INSERT INTO pool_members (pool_id, ship_id, cb_before, cb_after) VALUES ($1, $2, $3, $4) RETURNING *',
        [poolId, member.shipId, member.cbBefore, member.cbAfter]
      );
      results.push(this.mapToPoolMember(result.rows[0]));
    }

    return results;
  }

  async findPoolsByYear(year: number): Promise<Pool[]> {
    const result = await pool.query('SELECT * FROM pools WHERE year = $1 ORDER BY created_at DESC', [year]);
    return result.rows.map(this.mapToPool);
  }

  async findMembersByPool(poolId: number): Promise<PoolMember[]> {
    const result = await pool.query('SELECT * FROM pool_members WHERE pool_id = $1', [poolId]);
    return result.rows.map(this.mapToPoolMember);
  }

  private mapToPool(row: any): Pool {
    return {
      id: row.id,
      year: row.year,
      createdAt: row.created_at,
    };
  }

  private mapToPoolMember(row: any): PoolMember {
    return {
      id: row.id,
      poolId: row.pool_id,
      shipId: row.ship_id,
      cbBefore: parseFloat(row.cb_before),
      cbAfter: parseFloat(row.cb_after),
      createdAt: row.created_at,
    };
  }
}
