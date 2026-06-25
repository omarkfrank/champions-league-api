import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../../shared/errors/app-error.js';
import { errorResponse } from '../../shared/http/api-response.js';
import { logger } from '../../shared/logger/logger.js';
import { env } from '../../config/env.js';

/**
 * Middleware global de erros.
 *
 * Responsabilidade única:
 * converter qualquer erro lançado pela aplicação em uma resposta HTTP segura,
 * padronizada e útil para o cliente da API.
 */
export const errorHandlerMiddleware: ErrorRequestHandler = (error, request, response, _next) => {
  if (error instanceof ZodError) {
    return response.status(400).json(
      errorResponse('VALIDATION_ERROR', 'Invalid request payload.', error.flatten().fieldErrors)
    );
  }

  if (error instanceof AppError) {
    return response.status(error.statusCode).json(
      errorResponse(error.code, error.message, error.details)
    );
  }

  logger.error({
    error,
    method: request.method,
    path: request.originalUrl
  }, 'Unexpected application error');

  return response.status(500).json(
    errorResponse(
      'INTERNAL_SERVER_ERROR',
      'An unexpected error occurred.',
      env.isProduction ? undefined : String(error)
    )
  );
};
