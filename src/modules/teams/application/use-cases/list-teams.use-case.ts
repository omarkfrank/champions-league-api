import type { TeamRepository } from '../../domain/team.repository.js';
import type { TeamOutputDTO } from '../dtos/team-output.dto.js';

/**
 * Caso de uso responsável por listar equipes.
 *
 * A listagem fica fora do controller para manter a camada HTTP simples e para
 * permitir reutilização futura em GraphQL, filas, jobs ou outros adaptadores.
 */
export class ListTeamsUseCase {
  constructor(private readonly teamRepository: TeamRepository) {}

  public async execute(): Promise<TeamOutputDTO[]> {
    const teams = await this.teamRepository.findAll();

    return teams.map((team) => team.toJSON());
  }
}
