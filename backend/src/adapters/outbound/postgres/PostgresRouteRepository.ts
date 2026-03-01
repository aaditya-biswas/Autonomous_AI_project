import { RouteRepository } from '../../../core/ports/RouteRepository';
import { Route, CreateRouteDTO } from '../../../core/domain/Route';
import { pool } from '../../../infrastructure/db/connection';

export class PostgresRouteRepository implements RouteRepository {
  async findAll(filters?: { vesselType?: string; fuelType?: string; year?: number }): Promise<Route[]> {
    let query = 'SELECT * FROM routes WHERE 1=1';
    const params: any[] = [];
    let paramIndex = 1;

    if (filters?.vesselType) {
      query += ` AND vessel_type = $${paramIndex++}`;
      params.push(filters.vesselType);
    }
    if (filters?.fuelType) {
      query += ` AND fuel_type = $${paramIndex++}`;
      params.push(filters.fuelType);
    }
    if (filters?.year) {
      query += ` AND year = $${paramIndex++}`;
      params.push(filters.year);
    }

    query += ' ORDER BY created_at DESC';

    const result = await pool.query(query, params);
    return result.rows.map(this.mapToRoute);
  }

  async findById(id: number): Promise<Route | null> {
    const result = await pool.query('SELECT * FROM routes WHERE id = $1', [id]);
    return result.rows[0] ? this.mapToRoute(result.rows[0]) : null;
  }

  async findByRouteId(routeId: string): Promise<Route | null> {
    const result = await pool.query('SELECT * FROM routes WHERE route_id = $1', [routeId]);
    return result.rows[0] ? this.mapToRoute(result.rows[0]) : null;
  }

  async findBaseline(): Promise<Route | null> {
    const result = await pool.query('SELECT * FROM routes WHERE is_baseline = true LIMIT 1');
    return result.rows[0] ? this.mapToRoute(result.rows[0]) : null;
  }

  async create(route: CreateRouteDTO): Promise<Route> {
    const result = await pool.query(
      `INSERT INTO routes (route_id, vessel_type, fuel_type, year, ghg_intensity, fuel_consumption, distance, total_emissions, is_baseline)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        route.routeId,
        route.vesselType,
        route.fuelType,
        route.year,
        route.ghgIntensity,
        route.fuelConsumption,
        route.distance,
        route.totalEmissions,
        route.isBaseline,
      ]
    );
    return this.mapToRoute(result.rows[0]);
  }

  async update(id: number, route: Partial<Route>): Promise<Route> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    Object.entries(route).forEach(([key, value]) => {
      if (value !== undefined && key !== 'id') {
        const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
        fields.push(`${snakeKey} = $${paramIndex++}`);
        values.push(value);
      }
    });

    values.push(id);
    const query = `UPDATE routes SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = $${paramIndex} RETURNING *`;
    
    const result = await pool.query(query, values);
    return this.mapToRoute(result.rows[0]);
  }

  async setBaseline(id: number): Promise<Route> {
    await pool.query('UPDATE routes SET is_baseline = false WHERE is_baseline = true');
    const result = await pool.query(
      'UPDATE routes SET is_baseline = true, updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *',
      [id]
    );
    return this.mapToRoute(result.rows[0]);
  }

  private mapToRoute(row: any): Route {
    return {
      id: row.id,
      routeId: row.route_id,
      vesselType: row.vessel_type,
      fuelType: row.fuel_type,
      year: row.year,
      ghgIntensity: parseFloat(row.ghg_intensity),
      fuelConsumption: parseFloat(row.fuel_consumption),
      distance: parseFloat(row.distance),
      totalEmissions: parseFloat(row.total_emissions),
      isBaseline: row.is_baseline,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}
