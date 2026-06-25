import { AppError } from '../../../../shared/errors/app-error.js';
import type { PlayerRepository } from '../../domain/player.repository.js';
import type { PlayerOutputDTO } from '../dtos/player-output.dto.js';

/**
 * Caso de uso responsável por buscar um jogador pelo ID.
 */
export class FindPlayerByIdUseCase {
  constructor(private readonly playerRepository: PlayerRepository) {}

  public async execute(id: string): Promise<PlayerOutputDTO> {
    const player = await this.playerRepository.findById(id);

    if (!player) {
      throw new AppError('Player not found.', 404, 'PLAYER_NOT_FOUND', { id });
    }

    return player.toJSON();
  }
}
