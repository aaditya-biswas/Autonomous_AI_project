export interface Route {
  id: number;
  routeId: string;
  vesselType: string;
  fuelType: string;
  year: number;
  ghgIntensity: number;
  fuelConsumption: number;
  distance: number;
  totalEmissions: number;
  isBaseline: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export type CreateRouteDTO = Omit<Route, 'id' | 'createdAt' | 'updatedAt'>;

export interface RouteComparison {
  baseline: Route;
  comparison: Route;
  percentDiff: number;
  compliant: boolean;
  target: number;
}
