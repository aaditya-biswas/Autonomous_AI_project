import { Route, RouteComparison, RouteFilters } from '../domain/Route';

export interface RouteService {
  getAllRoutes(filters?: RouteFilters): Promise<Route[]>;
  setBaseline(routeId: number): Promise<Route>;
  getComparison(): Promise<RouteComparison[]>;
}
