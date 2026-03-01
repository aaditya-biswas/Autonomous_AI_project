import axios from 'axios';
import { ComplianceService } from '../../core/ports/ComplianceService';
import { ComplianceBalance, BankingRequest, BankingResult } from '../../core/domain/Compliance';

const API_BASE_URL = '/api';

export class ApiComplianceService implements ComplianceService {
  async getComplianceBalance(shipId: string, year: number): Promise<ComplianceBalance> {
    const response = await axios.get(`${API_BASE_URL}/compliance/cb`, {
      params: { shipId, year },
    });
    return response.data;
  }

  async getAdjustedCB(shipId: string, year: number): Promise<ComplianceBalance> {
    const response = await axios.get(`${API_BASE_URL}/compliance/adjusted-cb`, {
      params: { shipId, year },
    });
    return response.data;
  }

  async bankSurplus(request: BankingRequest): Promise<BankingResult> {
    const response = await axios.post(`${API_BASE_URL}/banking/bank`, request);
    return response.data;
  }

  async applyBanked(request: BankingRequest): Promise<BankingResult> {
    const response = await axios.post(`${API_BASE_URL}/banking/apply`, request);
    return response.data;
  }
}
