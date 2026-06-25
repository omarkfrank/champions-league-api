import { Router } from 'express';
import { asyncHandler } from '../../../shared/http/async-handler.js';
import { authController } from '../auth.container.js';

const authRoutes = Router();

/**
 * Rotas públicas de autenticação.
 *
 * Apenas o login fica público. As demais rotas administrativas usam o middleware
 * requireAuthentication diretamente em seus módulos de apresentação.
 */
authRoutes.post('/login', asyncHandler(authController.login.bind(authController)));

export { authRoutes };
