export interface ShipCompliance {
  id: number;
  shipId: string;
  year: number;
  cbGco2eq: number;
  targetIntensity: number;
  actualIntensity: number;
  energyInScope: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export type CreateComplianceDTO = Omit<ShipCompliance, 'id' | 'createdAt' | 'updatedAt'>;

export interface ComplianceBalance {
  shipId: string;
  year: number;
  cbBefore: number;
  applied: number;
  cbAfter: number;
}

export const COMPLIANCE_CONSTANTS = {
  TARGET_INTENSITY_2025: 89.3368,
  BASELINE_INTENSITY: 91.16,
  ENERGY_CONVERSION_FACTOR: 41000,
} as const;
