import { Router } from 'express';
import { RouteController } from '../../adapters/inbound/http/RouteController';
import { ComplianceController } from '../../adapters/inbound/http/ComplianceController';
import { BankingController } from '../../adapters/inbound/http/BankingController';
import { PoolingController } from '../../adapters/inbound/http/PoolingController';
import { PostgresRouteRepository } from '../../adapters/outbound/postgres/PostgresRouteRepository';
import { PostgresComplianceRepository } from '../../adapters/outbound/postgres/PostgresComplianceRepository';
import { PostgresBankingRepository } from '../../adapters/outbound/postgres/PostgresBankingRepository';
import { PostgresPoolingRepository } from '../../adapters/outbound/postgres/PostgresPoolingRepository';

const routeRepository = new PostgresRouteRepository();
const complianceRepository = new PostgresComplianceRepository();
const bankingRepository = new PostgresBankingRepository();
const poolingRepository = new PostgresPoolingRepository();

const routeController = new RouteController(routeRepository);
const complianceController = new ComplianceController(complianceRepository, routeRepository, bankingRepository);
const bankingController = new BankingController(bankingRepository, complianceRepository);
const poolingController = new PoolingController(poolingRepository);

export function setupRoutes(): Router {
  const router = Router();

  router.get('/routes', (req, res) => routeController.getAllRoutes(req, res));
  router.post('/routes/:id/baseline', (req, res) => routeController.setBaseline(req, res));
  router.get('/routes/comparison', (req, res) => routeController.getComparison(req, res));

  router.get('/compliance/cb', (req, res) => complianceController.getComplianceBalance(req, res));
  router.get('/compliance/adjusted-cb', (req, res) => complianceController.getAdjustedCB(req, res));

  router.get('/banking/records', (req, res) => bankingController.getBankRecords(req, res));
  router.post('/banking/bank', (req, res) => bankingController.bankSurplus(req, res));
  router.post('/banking/apply', (req, res) => bankingController.applyBanked(req, res));

  router.post('/pools', (req, res) => poolingController.createPool(req, res));
  router.get('/pools', (req, res) => poolingController.getPoolsByYear(req, res));
  router.get('/pools/:poolId/members', (req, res) => poolingController.getPoolMembers(req, res));

  return router;
}
