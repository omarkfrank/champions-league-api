import { Router } from 'express';
import { requireAuthentication } from '../../../app/middlewares/require-authentication.middleware.js';
import { asyncHandler } from '../../../shared/http/async-handler.js';
import { seedController } from '../seeds.container.js';

const seedRoutes = Router();

/**
 * Rotas HTTP para carga de dados de demonstração.
 *
 * O método POST foi escolhido porque a operação altera o estado da API em
 * memória, criando equipes, jogadores e partidas para testes manuais.
 */
seedRoutes.post(
  '/champions-league',
  requireAuthentication,
  asyncHandler(seedController.seedChampionsLeague.bind(seedController))
);

export { seedRoutes };
