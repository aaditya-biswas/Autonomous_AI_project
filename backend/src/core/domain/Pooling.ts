export interface Pool {
  id: number;
  year: number;
  createdAt?: Date;
}

export interface PoolMember {
  id: number;
  poolId: number;
  shipId: string;
  cbBefore: number;
  cbAfter: number;
  createdAt?: Date;
}

export interface CreatePoolRequest {
  year: number;
  members: {
    shipId: string;
    cbBefore: number;
  }[];
}

export interface PoolValidationResult {
  valid: boolean;
  errors: string[];
  poolSum?: number;
}

export interface PoolAllocationResult {
  poolId: number;
  year: number;
  members: {
    shipId: string;
    cbBefore: number;
    cbAfter: number;
  }[];
  poolSum: number;
}
