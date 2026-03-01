import axios from 'axios';
import { RouteService } from '../../core/ports/RouteService';
import { Route, RouteComparison, RouteFilters } from '../../core/domain/Route';

const API_BASE_URL = '/api';

export class ApiRouteService implements RouteService {
  async getAllRoutes(filters?: RouteFilters): Promise<Route[]> {
    const params = new URLSearchParams();
    if (filters?.vesselType) params.append('vesselType', filters.vesselType);
    if (filters?.fuelType) params.append('fuelType', filters.fuelType);
    if (filters?.year) params.append('year', filters.year.toString());

    const response = await axios.get(`${API_BASE_URL}/routes?${params.toString()}`);
    return response.data;
  }

  async setBaseline(routeId: number): Promise<Route> {
    const response = await axios.post(`${API_BASE_URL}/routes/${routeId}/baseline`);
    return response.data;
  }

  async getComparison(): Promise<RouteComparison[]> {
    const response = await axios.get(`${API_BASE_URL}/routes/comparison`);
    return response.data;
  }
}
