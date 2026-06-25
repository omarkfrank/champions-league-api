import { AppError } from '../../../../shared/errors/app-error.js';
import type { MatchRepository } from '../../domain/match.repository.js';
import type { MatchOutputDTO } from '../dtos/match-output.dto.js';

/**
 * Caso de uso responsável por buscar uma partida pelo identificador.
 */
export class FindMatchByIdUseCase {
  constructor(private readonly matchRepository: MatchRepository) {}

  public async execute(id: string): Promise<MatchOutputDTO> {
    const match = await this.matchRepository.findById(id);

    if (!match) {
      throw new AppError('Match not found.', 404, 'MATCH_NOT_FOUND', { id });
    }

    return match.toJSON();
  }
}
