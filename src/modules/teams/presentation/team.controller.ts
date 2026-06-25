import type { Request, Response } from 'express';
import { successResponse } from '../../../shared/http/api-response.js';
import type { CreateTeamUseCase } from '../application/use-cases/create-team.use-case.js';
import type { DeleteTeamUseCase } from '../application/use-cases/delete-team.use-case.js';
import type { FindTeamByIdUseCase } from '../application/use-cases/find-team-by-id.use-case.js';
import type { ListTeamsUseCase } from '../application/use-cases/list-teams.use-case.js';
import type { UpdateTeamUseCase } from '../application/use-cases/update-team.use-case.js';
import {
  createTeamBodySchema,
  teamIdParamsSchema,
  updateTeamBodySchema
} from './schemas/team.schema.js';

/**
 * Controller HTTP do módulo Teams.
 *
 * Responsabilidade única:
 * - ler request;
 * - validar entrada;
 * - chamar o caso de uso correto;
 * - devolver response.
 *
 * Regras de negócio não ficam aqui. Isso mantém o controller fino, testável e
 * substituível por outros adaptadores no futuro.
 */
export class TeamController {
  constructor(
    private readonly createTeamUseCase: CreateTeamUseCase,
    private readonly listTeamsUseCase: ListTeamsUseCase,
    private readonly findTeamByIdUseCase: FindTeamByIdUseCase,
    private readonly updateTeamUseCase: UpdateTeamUseCase,
    private readonly deleteTeamUseCase: DeleteTeamUseCase
  ) {}

  public async create(request: Request, response: Response) {
    const input = createTeamBodySchema.parse(request.body);
    const team = await this.createTeamUseCase.execute(input);

    return response.status(201).json(successResponse(team));
  }

  public async list(_request: Request, response: Response) {
    const teams = await this.listTeamsUseCase.execute();

    return response.status(200).json(
      successResponse(teams, {
        total: teams.length
      })
    );
  }

  public async findById(request: Request, response: Response) {
    const { id } = teamIdParamsSchema.parse(request.params);
    const team = await this.findTeamByIdUseCase.execute(id);

    return response.status(200).json(successResponse(team));
  }

  public async update(request: Request, response: Response) {
    const { id } = teamIdParamsSchema.parse(request.params);
    const input = updateTeamBodySchema.parse(request.body);
    const team = await this.updateTeamUseCase.execute(id, input);

    return response.status(200).json(successResponse(team));
  }

  public async delete(request: Request, response: Response) {
    const { id } = teamIdParamsSchema.parse(request.params);

    await this.deleteTeamUseCase.execute(id);

    return response.status(204).send();
  }
}
