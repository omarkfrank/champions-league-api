import { AppError } from '../../../../shared/errors/app-error.js';
import { Team } from '../../domain/team.entity.js';
import type { TeamRepository } from '../../domain/team.repository.js';
import { TeamSlug } from '../../domain/value-objects/team-slug.value-object.js';
import type { CreateTeamInputDTO } from '../dtos/create-team.dto.js';
import type { TeamOutputDTO } from '../dtos/team-output.dto.js';

/**
 * Caso de uso responsável por criar uma equipe.
 *
 * Regras aplicadas:
 * - normaliza o slug;
 * - impede cadastro duplicado por slug;
 * - delega a criação da entidade para o domínio;
 * - persiste usando o contrato TeamRepository.
 */
export class CreateTeamUseCase {
  constructor(private readonly teamRepository: TeamRepository) {}

  public async execute(input: CreateTeamInputDTO): Promise<TeamOutputDTO> {
    const slug = TeamSlug.create(input.slug ?? input.name).toString();
    const teamAlreadyExists = await this.teamRepository.findBySlug(slug);

    if (teamAlreadyExists) {
      throw new AppError('Team already exists.', 409, 'TEAM_ALREADY_EXISTS', { slug });
    }

    const team = Team.create({ ...input, slug });
    const createdTeam = await this.teamRepository.create(team);

    return createdTeam.toJSON();
  }
}
