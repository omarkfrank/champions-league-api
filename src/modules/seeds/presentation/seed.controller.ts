import type { Request, Response } from 'express';
import { env } from '../../../config/env.js';
import { AppError } from '../../../shared/errors/app-error.js';
import { successResponse } from '../../../shared/http/api-response.js';
import type { SeedChampionsLeagueUseCase } from '../application/use-cases/seed-champions-league.use-case.js';

/**
 * Controller HTTP do módulo Seeds.
 *
 * Este controller existe apenas para facilitar demonstrações em ambiente de
 * desenvolvimento. Ele não contém regra de negócio: valida o ambiente, chama o
 * caso de uso e devolve uma resposta padronizada.
 */
export class SeedController {
  constructor(private readonly seedChampionsLeagueUseCase: SeedChampionsLeagueUseCase) {}

  public async seedChampionsLeague(_request: Request, response: Response) {
    if (env.isProduction) {
      throw new AppError(
        'Seed endpoint is disabled in production environment.',
        403,
        'SEED_DISABLED_IN_PRODUCTION'
      );
    }

    const seedResult = await this.seedChampionsLeagueUseCase.execute();

    return response.status(201).json(successResponse(seedResult));
  }
}
