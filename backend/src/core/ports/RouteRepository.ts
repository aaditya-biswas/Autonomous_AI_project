import { Route, CreateRouteDTO } from '../domain/Route';

export interface RouteRepository {
  findAll(filters?: { vesselType?: string; fuelType?: string; year?: number }): Promise<Route[]>;
  findById(id: number): Promise<Route | null>;
  findByRouteId(routeId: string): Promise<Route | null>;
  findBaseline(): Promise<Route | null>;
  create(route: CreateRouteDTO): Promise<Route>;
  update(id: number, route: Partial<Route>): Promise<Route>;
  setBaseline(id: number): Promise<Route>;
}
