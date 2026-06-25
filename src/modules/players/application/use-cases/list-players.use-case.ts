import type { PlayerRepository } from '../../domain/player.repository.js';
import type { PlayerOutputDTO } from '../dtos/player-output.dto.js';

/**
 * Caso de uso responsável por listar todos os jogadores cadastrados.
 *
 * A listagem fica fora do controller para que a regra seja reutilizável em
 * outros adaptadores, como GraphQL, jobs, filas ou testes de domínio.
 */
export class ListPlayersUseCase {
  constructor(private readonly playerRepository: PlayerRepository) {}

  public async execute(): Promise<PlayerOutputDTO[]> {
    const players = await this.playerRepository.findAll();

    return players.map((player) => player.toJSON());
  }
}
