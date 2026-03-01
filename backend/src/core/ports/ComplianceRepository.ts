import { ShipCompliance, CreateComplianceDTO } from '../domain/Compliance';

export interface ComplianceRepository {
  findByShipAndYear(shipId: string, year: number): Promise<ShipCompliance | null>;
  create(compliance: CreateComplianceDTO): Promise<ShipCompliance>;
  update(id: number, compliance: Partial<ShipCompliance>): Promise<ShipCompliance>;
}
