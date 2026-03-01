import { CreatePoolRequest, PoolAllocationResult } from '../domain/Pooling';

export interface PoolingService {
  createPool(request: CreatePoolRequest): Promise<PoolAllocationResult>;
}
