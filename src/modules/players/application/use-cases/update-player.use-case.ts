import { AppError } from '../../../../shared/errors/app-error.js';
import type { TeamRepository } from '../../../teams/domain/team.repository.js';
import type { PlayerRepository } from '../../domain/player.repository.js';
import type { PlayerOutputDTO } from '../dtos/player-output.dto.js';
import type { UpdatePlayerInputDTO } from '../dtos/update-player.dto.js';

/**
 * Caso de uso responsável por atualizar um jogador.
 *
 * Ele protege a consistência entre jogador, equipe e número da camisa. Caso o
 * jogador seja movido para outra equipe ou tenha a camisa alterada, a regra de
 * unicidade é reavaliada antes da atualização ser persistida.
 */
export class UpdatePlayerUseCase {
  constructor(
    private readonly playerRepository: PlayerRepository,
    private readonly teamRepository: TeamRepository
  ) {}

  public async execute(id: string, input: UpdatePlayerInputDTO): Promise<PlayerOutputDTO> {
    const player = await this.playerRepository.findById(id);

    if (!player) {
      throw new AppError('Player not found.', 404, 'PLAYER_NOT_FOUND', { id });
    }

    const targetTeamId = input.teamId ?? player.teamId;
    const targetShirtNumber = input.shirtNumber ?? player.shirtNumber;

    if (input.teamId !== undefined) {
      const team = await this.teamRepository.findById(input.teamId);

      if (!team) {
        throw new AppError('Team not found.', 404, 'TEAM_NOT_FOUND', { teamId: input.teamId });
      }
    }

    const playerWithSameShirtNumber = await this.playerRepository.findByTeamIdAndShirtNumber(
      targetTeamId,
      targetShirtNumber
    );

    if (playerWithSameShirtNumber && playerWithSameShirtNumber.id !== id) {
      throw new AppError('Shirt number already in use for this team.', 409, 'SHIRT_NUMBER_IN_USE', {
        teamId: targetTeamId,
        shirtNumber: targetShirtNumber
      });
    }

    player.update(input);
    const updatedPlayer = await this.playerRepository.update(player);

    return updatedPlayer.toJSON();
  }
}
