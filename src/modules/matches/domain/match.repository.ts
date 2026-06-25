import type { MatchStatus } from './match-status.js';
import type { Match } from './match.entity.js';

/**
 * Contrato de persistência do módulo Matches.
 *
 * Os casos de uso dependem somente desta interface. A implementação atual é em
 * memória, mas no futuro pode ser substituída por PostgreSQL, MongoDB ou outra
 * tecnologia sem reescrever regras de negócio.
 */
export interface MatchRepository {
  create(match: Match): Promise<Match>;
  findAll(status?: MatchStatus): Promise<Match[]>;
  findById(id: string): Promise<Match | null>;
  update(match: Match): Promise<Match>;
  delete(id: string): Promise<void>;
}
