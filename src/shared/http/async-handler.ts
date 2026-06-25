import type { NextFunction, Request, Response } from 'express';

/**
 * Helper para controllers assíncronos.
 *
 * Mesmo com melhorias no Express 5 para lidar com Promises, este wrapper deixa
 * explícito o fluxo de tratamento de erro e mantém os controllers consistentes.
 */
export function asyncHandler(
  handler: (request: Request, response: Response, next: NextFunction) => Promise<unknown>
) {
  return (request: Request, response: Response, next: NextFunction) => {
    Promise.resolve(handler(request, response, next)).catch(next);
  };
}
