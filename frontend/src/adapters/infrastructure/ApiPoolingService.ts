import axios from 'axios';
import { PoolingService } from '../../core/ports/PoolingService';
import { CreatePoolRequest, PoolAllocationResult } from '../../core/domain/Pooling';

const API_BASE_URL = '/api';

export class ApiPoolingService implements PoolingService {
  async createPool(request: CreatePoolRequest): Promise<PoolAllocationResult> {
    const response = await axios.post(`${API_BASE_URL}/pools`, request);
    return response.data;
  }
}
