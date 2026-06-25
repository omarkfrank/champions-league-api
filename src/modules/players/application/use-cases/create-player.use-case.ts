import { AppError } from '../../../../shared/errors/app-error.js';
import type { TeamRepository } from '../../../teams/domain/team.repository.js';
import { Player } from '../../domain/player.entity.js';
import type { PlayerRepository } from '../../domain/player.repository.js';
import type { CreatePlayerInputDTO } from '../dtos/create-player.dto.js';
import type { PlayerOutputDTO } from '../dtos/player-output.dto.js';

/**
 * Caso de uso responsável por criar um jogador.
 *
 * Regras aplicadas:
 * - o jogador deve pertencer a uma equipe existente;
 * - o número da camisa não pode estar em uso por outro jogador da mesma equipe;
 * - a entidade é criada no domínio e persistida pelo contrato PlayerRepository.
 */
export class CreatePlayerUseCase {
  constructor(
    private readonly playerRepository: PlayerRepository,
    private readonly teamRepository: TeamRepository
  ) {}

  public async execute(input: CreatePlayerInputDTO): Promise<PlayerOutputDTO> {
    const team = await this.teamRepository.findById(input.teamId);

    if (!team) {
      throw new AppError('Team not found.', 404, 'TEAM_NOT_FOUND', { teamId: input.teamId });
    }

    const playerWithSameShirtNumber = await this.playerRepository.findByTeamIdAndShirtNumber(
      input.teamId,
      input.shirtNumber
    );

    if (playerWithSameShirtNumber) {
      throw new AppError('Shirt number already in use for this team.', 409, 'SHIRT_NUMBER_IN_USE', {
        teamId: input.teamId,
        shirtNumber: input.shirtNumber
      });
    }

    const player = Player.create(input);
    const createdPlayer = await this.playerRepository.create(player);

    return createdPlayer.toJSON();
  }
}
