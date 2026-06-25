import { Router } from 'express';
import { requireAuthentication } from '../../../app/middlewares/require-authentication.middleware.js';
import { asyncHandler } from '../../../shared/http/async-handler.js';
import { matchController } from '../matches.container.js';

const matchRoutes = Router();

/**
 * Rotas HTTP do módulo Matches.
 *
 * O arquivo apenas liga endpoints aos métodos do controller. Isso respeita o
 * princípio da responsabilidade única e mantém a camada de transporte isolada.
 */
matchRoutes.post(
  '/',
  requireAuthentication,
  asyncHandler(matchController.schedule.bind(matchController))
);
matchRoutes.get('/', asyncHandler(matchController.list.bind(matchController)));
matchRoutes.get('/:id', asyncHandler(matchController.findById.bind(matchController)));
matchRoutes.patch(
  '/:id/result',
  requireAuthentication,
  asyncHandler(matchController.registerResult.bind(matchController))
);
matchRoutes.delete(
  '/:id',
  requireAuthentication,
  asyncHandler(matchController.delete.bind(matchController))
);

export { matchRoutes };
