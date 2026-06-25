import type { Team } from './team.entity.js';

/**
 * Contrato de persistência do módulo Teams.
 *
 * A aplicação conhece apenas esta interface. Hoje usamos um repositório em
 * memória, mas futuramente podemos trocar por PostgreSQL, MongoDB ou API
 * externa sem alterar os casos de uso.
 */
export interface TeamRepository {
  create(team: Team): Promise<Team>;
  findAll(): Promise<Team[]>;
  findById(id: string): Promise<Team | null>;
  findBySlug(slug: string): Promise<Team | null>;
  update(team: Team): Promise<Team>;
  delete(id: string): Promise<void>;
}
