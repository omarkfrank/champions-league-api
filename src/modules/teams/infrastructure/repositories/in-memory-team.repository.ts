import type { Team } from '../../domain/team.entity.js';
import type { TeamRepository } from '../../domain/team.repository.js';

/**
 * Implementação em memória do TeamRepository.
 *
 * Esta classe simula persistência sem banco de dados. É ideal para aprendizado,
 * testes e prototipação, mantendo a arquitetura preparada para substituir por
 * PostgreSQL, MongoDB ou outro mecanismo no futuro.
 */
export class InMemoryTeamRepository implements TeamRepository {
  private readonly teams = new Map<string, Team>();

  public async create(team: Team): Promise<Team> {
    this.teams.set(team.id, team);
    return team;
  }

  public async findAll(): Promise<Team[]> {
    return Array.from(this.teams.values()).sort((currentTeam, nextTeam) =>
      currentTeam.name.localeCompare(nextTeam.name)
    );
  }

  public async findById(id: string): Promise<Team | null> {
    return this.teams.get(id) ?? null;
  }

  public async findBySlug(slug: string): Promise<Team | null> {
    return Array.from(this.teams.values()).find((team) => team.slug === slug) ?? null;
  }

  public async update(team: Team): Promise<Team> {
    this.teams.set(team.id, team);
    return team;
  }

  public async delete(id: string): Promise<void> {
    this.teams.delete(id);
  }
}
