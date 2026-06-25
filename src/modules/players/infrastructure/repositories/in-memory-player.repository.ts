import type { Player } from '../../domain/player.entity.js';
import type { PlayerRepository } from '../../domain/player.repository.js';

/**
 * Implementação em memória do PlayerRepository.
 *
 * Ela mantém os dados em um Map apenas durante a execução da aplicação. Isso é
 * ótimo para aprendizado, testes automatizados e evolução incremental antes de
 * plugar uma persistência real como PostgreSQL.
 */
export class InMemoryPlayerRepository implements PlayerRepository {
  private readonly players = new Map<string, Player>();

  public async create(player: Player): Promise<Player> {
    this.players.set(player.id, player);
    return player;
  }

  public async findAll(): Promise<Player[]> {
    return Array.from(this.players.values()).sort((currentPlayer, nextPlayer) =>
      currentPlayer.toJSON().name.localeCompare(nextPlayer.toJSON().name)
    );
  }

  public async findById(id: string): Promise<Player | null> {
    return this.players.get(id) ?? null;
  }

  public async findByTeamId(teamId: string): Promise<Player[]> {
    return Array.from(this.players.values())
      .filter((player) => player.teamId === teamId)
      .sort((currentPlayer, nextPlayer) => currentPlayer.shirtNumber - nextPlayer.shirtNumber);
  }

  public async findByTeamIdAndShirtNumber(
    teamId: string,
    shirtNumber: number
  ): Promise<Player | null> {
    return (
      Array.from(this.players.values()).find(
        (player) => player.teamId === teamId && player.shirtNumber === shirtNumber
      ) ?? null
    );
  }

  public async update(player: Player): Promise<Player> {
    this.players.set(player.id, player);
    return player;
  }

  public async delete(id: string): Promise<void> {
    this.players.delete(id);
  }
}
