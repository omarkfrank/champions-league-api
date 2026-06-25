import { Router } from 'express';
import { requireAuthentication } from '../../../app/middlewares/require-authentication.middleware.js';
import { asyncHandler } from '../../../shared/http/async-handler.js';
import { teamController } from '../teams.container.js';

const teamRoutes = Router();

/**
 * Rotas HTTP do módulo Teams.
 *
 * Este arquivo apenas mapeia endpoints para métodos do controller. Ele não
 * contém regra de negócio, validação manual ou acesso a dados.
 */
teamRoutes.post(
  '/',
  requireAuthentication,
  asyncHandler(teamController.create.bind(teamController))
);
teamRoutes.get('/', asyncHandler(teamController.list.bind(teamController)));
teamRoutes.get('/:id', asyncHandler(teamController.findById.bind(teamController)));
teamRoutes.put(
  '/:id',
  requireAuthentication,
  asyncHandler(teamController.update.bind(teamController))
);
teamRoutes.delete(
  '/:id',
  requireAuthentication,
  asyncHandler(teamController.delete.bind(teamController))
);

export { teamRoutes };
