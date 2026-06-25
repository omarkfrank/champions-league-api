import { Router } from 'express';
import { requireAuthentication } from '../../../app/middlewares/require-authentication.middleware.js';
import { asyncHandler } from '../../../shared/http/async-handler.js';
import { playerController } from '../players.container.js';

const playerRoutes = Router();
const teamPlayerRoutes = Router({ mergeParams: true });

/**
 * Rotas HTTP do módulo Players.
 *
 * Aqui registramos apenas o mapeamento endpoint → controller. Validação, regras
 * de negócio e persistência seguem separadas nas camadas apropriadas.
 */
playerRoutes.post(
  '/',
  requireAuthentication,
  asyncHandler(playerController.create.bind(playerController))
);
playerRoutes.get('/', asyncHandler(playerController.list.bind(playerController)));
playerRoutes.get('/:id', asyncHandler(playerController.findById.bind(playerController)));
playerRoutes.put(
  '/:id',
  requireAuthentication,
  asyncHandler(playerController.update.bind(playerController))
);
playerRoutes.delete(
  '/:id',
  requireAuthentication,
  asyncHandler(playerController.delete.bind(playerController))
);

/**
 * Rota aninhada para facilitar consultas por equipe.
 *
 * Exemplo: GET /api/v1/teams/:teamId/players
 */
teamPlayerRoutes.get('/', asyncHandler(playerController.findByTeam.bind(playerController)));

export { playerRoutes, teamPlayerRoutes };
