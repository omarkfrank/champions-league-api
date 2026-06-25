import type { Player } from './player.entity.js';

/**
 * Contrato de persistência do módulo Players.
 *
 * Os casos de uso dependem deste contrato, e não de uma implementação concreta.
 * Isso mantém o módulo preparado para trocar persistência em memória por banco
 * relacional, documento, cache ou API externa sem reescrever regra de negócio.
 */
export interface PlayerRepository {
  create(player: Player): Promise<Player>;
  findAll(): Promise<Player[]>;
  findById(id: string): Promise<Player | null>;
  findByTeamId(teamId: string): Promise<Player[]>;
  findByTeamIdAndShirtNumber(teamId: string, shirtNumber: number): Promise<Player | null>;
  update(player: Player): Promise<Player>;
  delete(id: string): Promise<void>;
}
