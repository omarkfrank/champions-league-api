import { AppError } from '../../../../shared/errors/app-error.js';
import type { MatchRepository } from '../../domain/match.repository.js';

/**
 * Caso de uso responsável por remover uma partida do armazenamento atual.
 */
export class DeleteMatchUseCase {
  constructor(private readonly matchRepository: MatchRepository) {}

  public async execute(id: string): Promise<void> {
    const match = await this.matchRepository.findById(id);

    if (!match) {
      throw new AppError('Match not found.', 404, 'MATCH_NOT_FOUND', { id });
    }

    await this.matchRepository.delete(id);
  }
}
