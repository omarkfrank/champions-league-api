import { AppError } from '../../../../shared/errors/app-error.js';
import type { PlayerRepository } from '../../domain/player.repository.js';

/**
 * Caso de uso responsável por remover um jogador.
 *
 * Nesta etapa usamos remoção física em memória. Em produção, esse caso de uso
 * poderia evoluir para soft delete sem afetar controller, rotas ou clientes.
 */
export class DeletePlayerUseCase {
  constructor(private readonly playerRepository: PlayerRepository) {}

  public async execute(id: string): Promise<void> {
    const player = await this.playerRepository.findById(id);

    if (!player) {
      throw new AppError('Player not found.', 404, 'PLAYER_NOT_FOUND', { id });
    }

    await this.playerRepository.delete(id);
  }
}
