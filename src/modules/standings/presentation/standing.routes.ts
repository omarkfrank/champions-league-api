import { Router } from 'express';
import { asyncHandler } from '../../../shared/http/async-handler.js';
import { standingController } from '../standings.container.js';

const standingRoutes = Router();

/**
 * Rotas HTTP do módulo Standings.
 *
 * A classificação é exposta em uma rota de leitura, pois nesta etapa ela é
 * calculada automaticamente a partir das partidas finalizadas.
 */
standingRoutes.get('/', asyncHandler(standingController.list.bind(standingController)));

export { standingRoutes };
