import { AppError } from '../../../../shared/errors/app-error.js';
import type { MatchRepository } from '../../domain/match.repository.js';
import type { MatchOutputDTO } from '../dtos/match-output.dto.js';
import type { RegisterMatchResultInputDTO } from '../dtos/register-match-result.dto.js';

/**
 * Caso de uso responsável por registrar o resultado de uma partida.
 *
 * Esta operação altera o estado da partida para FINISHED. Isso prepara a base
 * para o módulo de classificação, que deverá considerar somente jogos
 * finalizados no cálculo de pontos e estatísticas.
 */
export class RegisterMatchResultUseCase {
  constructor(private readonly matchRepository: MatchRepository) {}

  public async execute(id: string, input: RegisterMatchResultInputDTO): Promise<MatchOutputDTO> {
    const match = await this.matchRepository.findById(id);

    if (!match) {
      throw new AppError('Match not found.', 404, 'MATCH_NOT_FOUND', { id });
    }

    if (match.status === 'CANCELED') {
      throw new AppError('Cannot register result for a canceled match.', 409, 'MATCH_CANCELED', {
        id
      });
    }

    match.registerResult(input);

    const updatedMatch = await this.matchRepository.update(match);

    return updatedMatch.toJSON();
  }
}
