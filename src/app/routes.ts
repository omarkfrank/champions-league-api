import { Router } from 'express';
import { authRoutes } from '../modules/auth/presentation/auth.routes.js';
import { healthRoutes } from '../modules/health/presentation/health.routes.js';
import { matchRoutes } from '../modules/matches/presentation/match.routes.js';
import { seedRoutes } from '../modules/seeds/presentation/seed.routes.js';
import { standingRoutes } from '../modules/standings/presentation/standing.routes.js';
import {
  playerRoutes,
  teamPlayerRoutes
} from '../modules/players/presentation/player.routes.js';
import { teamRoutes } from '../modules/teams/presentation/team.routes.js';

/**
 * Arquivo agregador de rotas da aplicação.
 *
 * Neste ponto, cada módulo registra suas próprias rotas e o app apenas monta
 * tudo em um único Router principal. Isso evita acoplamento entre módulos.
 */
const routes = Router();

routes.use(healthRoutes);
routes.use('/auth', authRoutes);
routes.use('/teams', teamRoutes);
routes.use('/players', playerRoutes);
routes.use('/matches', matchRoutes);
routes.use('/standings', standingRoutes);
routes.use('/seeds', seedRoutes);
routes.use('/teams/:teamId/players', teamPlayerRoutes);

export { routes };
