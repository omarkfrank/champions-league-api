import type { Request, Response } from 'express';
import { successResponse } from '../../../shared/http/api-response.js';
import type { DeleteMatchUseCase } from '../application/use-cases/delete-match.use-case.js';
import type { FindMatchByIdUseCase } from '../application/use-cases/find-match-by-id.use-case.js';
import type { ListMatchesUseCase } from '../application/use-cases/list-matches.use-case.js';
import type { RegisterMatchResultUseCase } from '../application/use-cases/register-match-result.use-case.js';
import type { ScheduleMatchUseCase } from '../application/use-cases/schedule-match.use-case.js';
import {
  createMatchBodySchema,
  listMatchesQuerySchema,
  matchIdParamsSchema,
  registerMatchResultBodySchema
} from './schemas/match.schema.js';

/**
 * Controller HTTP do módulo Matches.
 *
 * Responsabilidade única:
 * - validar entrada HTTP;
 * - acionar o caso de uso adequado;
 * - devolver resposta padronizada.
 *
 * Regras como existência de equipes, jogo contra si mesmo e mudança para
 * FINISHED não ficam aqui; elas pertencem aos casos de uso e à entidade.
 */
export class MatchController {
  constructor(
    private readonly scheduleMatchUseCase: ScheduleMatchUseCase,
    private readonly listMatchesUseCase: ListMatchesUseCase,
    private readonly findMatchByIdUseCase: FindMatchByIdUseCase,
    private readonly registerMatchResultUseCase: RegisterMatchResultUseCase,
    private readonly deleteMatchUseCase: DeleteMatchUseCase
  ) {}

  public async schedule(request: Request, response: Response) {
    const input = createMatchBodySchema.parse(request.body);
    const match = await this.scheduleMatchUseCase.execute(input);

    return response.status(201).json(successResponse(match));
  }

  public async list(request: Request, response: Response) {
    const query = listMatchesQuerySchema.parse(request.query);
    const matches = await this.listMatchesUseCase.execute(query);

    return response.status(200).json(
      successResponse(matches, {
        total: matches.length,
        ...(query.status ? { status: query.status } : {})
      })
    );
  }

  public async findById(request: Request, response: Response) {
    const { id } = matchIdParamsSchema.parse(request.params);
    const match = await this.findMatchByIdUseCase.execute(id);

    return response.status(200).json(successResponse(match));
  }

  public async registerResult(request: Request, response: Response) {
    const { id } = matchIdParamsSchema.parse(request.params);
    const input = registerMatchResultBodySchema.parse(request.body);
    const match = await this.registerMatchResultUseCase.execute(id, input);

    return response.status(200).json(successResponse(match));
  }

  public async delete(request: Request, response: Response) {
    const { id } = matchIdParamsSchema.parse(request.params);

    await this.deleteMatchUseCase.execute(id);

    return response.status(204).send();
  }
}
