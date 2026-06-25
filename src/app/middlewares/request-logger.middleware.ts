import type { NextFunction, Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import { logger } from '../../shared/logger/logger.js';

/**
 * Middleware de logging por requisição.
 *
 * Responsabilidades:
 * - gerar um requestId para rastreabilidade;
 * - registrar método, rota, status e tempo de resposta;
 * - adicionar o requestId no header de resposta.
 */
export function requestLoggerMiddleware(
  request: Request,
  response: Response,
  next: NextFunction
) {
  const requestId = randomUUID();
  const startedAt = performance.now();

  response.setHeader('x-request-id', requestId);

  response.on('finish', () => {
    const durationInMs = Number((performance.now() - startedAt).toFixed(2));

    logger.info({
      requestId,
      method: request.method,
      path: request.originalUrl,
      statusCode: response.statusCode,
      durationInMs
    }, 'HTTP request completed');
  });

  next();
}
