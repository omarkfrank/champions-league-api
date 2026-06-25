import { AppError } from '../../../../shared/errors/app-error.js';
import type { TeamRepository } from '../../../teams/domain/team.repository.js';
import type { PlayerRepository } from '../../domain/player.repository.js';
import type { PlayerOutputDTO } from '../dtos/player-output.dto.js';

/**
 * Caso de uso responsável por listar jogadores de uma equipe específica.
 *
 * Antes de listar, validamos se a equipe existe. Isso evita devolver uma lista
 * vazia para um ID inválido e torna o contrato HTTP mais claro para o cliente.
 */
export class FindPlayersByTeamUseCase {
  constructor(
    private readonly playerRepository: PlayerRepository,
    private readonly teamRepository: TeamRepository
  ) {}

  public async execute(teamId: string): Promise<PlayerOutputDTO[]> {
    const team = await this.teamRepository.findById(teamId);

    if (!team) {
      throw new AppError('Team not found.', 404, 'TEAM_NOT_FOUND', { teamId });
    }

    const players = await this.playerRepository.findByTeamId(teamId);

    return players.map((player) => player.toJSON());
  }
}
