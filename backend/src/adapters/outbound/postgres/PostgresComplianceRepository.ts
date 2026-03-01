import { ComplianceRepository } from '../../../core/ports/ComplianceRepository';
import { ShipCompliance, CreateComplianceDTO } from '../../../core/domain/Compliance';
import { pool } from '../../../infrastructure/db/connection';

export class PostgresComplianceRepository implements ComplianceRepository {
  async findByShipAndYear(shipId: string, year: number): Promise<ShipCompliance | null> {
    const result = await pool.query(
      'SELECT * FROM ship_compliance WHERE ship_id = $1 AND year = $2',
      [shipId, year]
    );
    return result.rows[0] ? this.mapToCompliance(result.rows[0]) : null;
  }

  async create(compliance: CreateComplianceDTO): Promise<ShipCompliance> {
    const result = await pool.query(
      `INSERT INTO ship_compliance (ship_id, year, cb_gco2eq, target_intensity, actual_intensity, energy_in_scope)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        compliance.shipId,
        compliance.year,
        compliance.cbGco2eq,
        compliance.targetIntensity,
        compliance.actualIntensity,
        compliance.energyInScope,
      ]
    );
    return this.mapToCompliance(result.rows[0]);
  }

  async update(id: number, compliance: Partial<ShipCompliance>): Promise<ShipCompliance> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    Object.entries(compliance).forEach(([key, value]) => {
      if (value !== undefined && key !== 'id') {
        const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
        fields.push(`${snakeKey} = $${paramIndex++}`);
        values.push(value);
      }
    });

    values.push(id);
    const query = `UPDATE ship_compliance SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = $${paramIndex} RETURNING *`;
    
    const result = await pool.query(query, values);
    return this.mapToCompliance(result.rows[0]);
  }

  private mapToCompliance(row: any): ShipCompliance {
    return {
      id: row.id,
      shipId: row.ship_id,
      year: row.year,
      cbGco2eq: parseFloat(row.cb_gco2eq),
      targetIntensity: parseFloat(row.target_intensity),
      actualIntensity: parseFloat(row.actual_intensity),
      energyInScope: parseFloat(row.energy_in_scope),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}
