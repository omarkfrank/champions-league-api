import type { Request, Response } from 'express';
import { successResponse } from '../../../shared/http/api-response.js';
import type { CalculateStandingsUseCase } from '../application/use-cases/calculate-standings.use-case.js';

/**
 * Controller HTTP do módulo Standings.
 *
 * Responsabilidade única:
 * - receber a requisição HTTP;
 * - acionar o caso de uso de classificação;
 * - devolver a resposta padronizada.
 *
 * Nenhuma regra de pontuação fica no controller. Pontos, saldo de gols e
 * critérios de ordenação pertencem ao domínio e ao caso de uso.
 */
export class StandingController {
  constructor(private readonly calculateStandingsUseCase: CalculateStandingsUseCase) {}

  public async list(_request: Request, response: Response) {
    const standings = await this.calculateStandingsUseCase.execute();

    return response.status(200).json(
      successResponse(standings, {
        total: standings.length,
        criteria: ['points', 'goalDifference', 'goalsFor', 'teamName']
      })
    );
  }
}
