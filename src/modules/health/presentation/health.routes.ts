import { Router } from 'express';
import { HealthController } from './health.controller.js';

const healthRoutes = Router();
const healthController = new HealthController();

/**
 * GET /health
 *
 * Endpoint simples para verificar se a API está ativa.
 */
healthRoutes.get('/health', healthController.check.bind(healthController));

export { healthRoutes };
