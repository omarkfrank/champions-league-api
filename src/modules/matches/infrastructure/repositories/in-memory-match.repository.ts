import type { MatchStatus } from '../../domain/match-status.js';
import type { Match } from '../../domain/match.entity.js';
import type { MatchRepository } from '../../domain/match.repository.js';

/**
 * Implementação em memória do MatchRepository.
 *
 * Mantém os jogos em um Map durante a execução da aplicação. Essa abordagem é
 * simples para desenvolvimento, testes e evolução incremental antes da entrada
 * de uma persistência real.
 */
export class InMemoryMatchRepository implements MatchRepository {
  private readonly matches = new Map<string, Match>();

  public async create(match: Match): Promise<Match> {
    this.matches.set(match.id, match);
    return match;
  }

  public async findAll(status?: MatchStatus): Promise<Match[]> {
    return Array.from(this.matches.values())
      .filter((match) => (status ? match.status === status : true))
      .sort(
        (currentMatch, nextMatch) =>
          new Date(currentMatch.toJSON().matchDate).getTime() -
          new Date(nextMatch.toJSON().matchDate).getTime()
      );
  }

  public async findById(id: string): Promise<Match | null> {
    return this.matches.get(id) ?? null;
  }

  public async update(match: Match): Promise<Match> {
    this.matches.set(match.id, match);
    return match;
  }

  public async delete(id: string): Promise<void> {
    this.matches.delete(id);
  }
}
