import type { Request, Response } from 'express';
import { errorResponse } from '../../shared/http/api-response.js';

/**
 * Middleware para rotas inexistentes.
 *
 * Ele fica depois de todas as rotas registradas. Se nenhuma rota responder,
 * a API devolve 404 de forma padronizada.
 */
export function notFoundMiddleware(request: Request, response: Response) {
  return response.status(404).json(
    errorResponse(
      'ROUTE_NOT_FOUND',
      `Route ${request.method} ${request.originalUrl} was not found.`
    )
  );
}
