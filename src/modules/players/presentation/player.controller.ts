import type { Request, Response } from 'express';
import { successResponse } from '../../../shared/http/api-response.js';
import type { CreatePlayerUseCase } from '../application/use-cases/create-player.use-case.js';
import type { DeletePlayerUseCase } from '../application/use-cases/delete-player.use-case.js';
import type { FindPlayerByIdUseCase } from '../application/use-cases/find-player-by-id.use-case.js';
import type { FindPlayersByTeamUseCase } from '../application/use-cases/find-players-by-team.use-case.js';
import type { ListPlayersUseCase } from '../application/use-cases/list-players.use-case.js';
import type { UpdatePlayerUseCase } from '../application/use-cases/update-player.use-case.js';
import {
  createPlayerBodySchema,
  playerIdParamsSchema,
  teamPlayersParamsSchema,
  updatePlayerBodySchema
} from './schemas/player.schema.js';

/**
 * Controller HTTP do módulo Players.
 *
 * Responsabilidade única:
 * - validar params/body da requisição;
 * - chamar o caso de uso apropriado;
 * - devolver uma resposta HTTP padronizada.
 *
 * Nenhuma regra de negócio fica neste arquivo. Essa separação mantém a API
 * testável, escalável e fácil de adaptar para outros protocolos no futuro.
 */
export class PlayerController {
  constructor(
    private readonly createPlayerUseCase: CreatePlayerUseCase,
    private readonly listPlayersUseCase: ListPlayersUseCase,
    private readonly findPlayerByIdUseCase: FindPlayerByIdUseCase,
    private readonly findPlayersByTeamUseCase: FindPlayersByTeamUseCase,
    private readonly updatePlayerUseCase: UpdatePlayerUseCase,
    private readonly deletePlayerUseCase: DeletePlayerUseCase
  ) {}

  public async create(request: Request, response: Response) {
    const input = createPlayerBodySchema.parse(request.body);
    const player = await this.createPlayerUseCase.execute(input);

    return response.status(201).json(successResponse(player));
  }

  public async list(_request: Request, response: Response) {
    const players = await this.listPlayersUseCase.execute();

    return response.status(200).json(
      successResponse(players, {
        total: players.length
      })
    );
  }

  public async findById(request: Request, response: Response) {
    const { id } = playerIdParamsSchema.parse(request.params);
    const player = await this.findPlayerByIdUseCase.execute(id);

    return response.status(200).json(successResponse(player));
  }

  public async findByTeam(request: Request, response: Response) {
    const { teamId } = teamPlayersParamsSchema.parse(request.params);
    const players = await this.findPlayersByTeamUseCase.execute(teamId);

    return response.status(200).json(
      successResponse(players, {
        total: players.length,
        teamId
      })
    );
  }

  public async update(request: Request, response: Response) {
    const { id } = playerIdParamsSchema.parse(request.params);
    const input = updatePlayerBodySchema.parse(request.body);
    const player = await this.updatePlayerUseCase.execute(id, input);

    return response.status(200).json(successResponse(player));
  }

  public async delete(request: Request, response: Response) {
    const { id } = playerIdParamsSchema.parse(request.params);

    await this.deletePlayerUseCase.execute(id);

    return response.status(204).send();
  }
}
