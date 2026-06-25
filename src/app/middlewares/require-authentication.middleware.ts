import type { RequestHandler } from 'express';
import { authTokenService } from '../../modules/auth/auth.container.js';
import { AppError } from '../../shared/errors/app-error.js';

/**
 * Middleware de autenticação Bearer Token.
 *
 * Responsabilidade única:
 * - ler o header Authorization;
 * - validar o formato Bearer;
 * - verificar assinatura e expiração do token;
 * - bloquear acesso quando o token estiver ausente ou inválido.
 */
export const requireAuthentication: RequestHandler = (request, response, next) => {
  const authorizationHeader = request.headers.authorization;

  if (!authorizationHeader) {
    throw new AppError('Authentication token is required.', 401, 'AUTH_MISSING_TOKEN');
  }

  const [scheme, token] = authorizationHeader.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw new AppError('Invalid authorization header format.', 401, 'AUTH_INVALID_TOKEN');
  }

  authTokenService.verify(token);

  return next();
};
