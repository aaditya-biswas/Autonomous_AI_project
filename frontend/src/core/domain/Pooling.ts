export interface PoolMember {
  shipId: string;
  cbBefore: number;
  cbAfter?: number;
}

export interface CreatePoolRequest {
  year: number;
  members: PoolMember[];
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
