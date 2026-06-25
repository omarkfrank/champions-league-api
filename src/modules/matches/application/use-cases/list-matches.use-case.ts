import type { MatchRepository } from '../../domain/match.repository.js';
import type { ListMatchesInputDTO } from '../dtos/list-matches.dto.js';
import type { MatchOutputDTO } from '../dtos/match-output.dto.js';

/**
 * Caso de uso responsável por listar partidas.
 *
 * O filtro por status permite que clientes consumam apenas partidas agendadas,
 * finalizadas ou em outro estado, sem colocar regra de consulta no controller.
 */
export class ListMatchesUseCase {
  constructor(private readonly matchRepository: MatchRepository) {}

  public async execute(input: ListMatchesInputDTO = {}): Promise<MatchOutputDTO[]> {
    const matches = await this.matchRepository.findAll(input.status);

    return matches.map((match) => match.toJSON());
  }
}
