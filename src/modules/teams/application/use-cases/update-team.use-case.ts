import { AppError } from '../../../../shared/errors/app-error.js';
import type { TeamRepository } from '../../domain/team.repository.js';
import { TeamSlug } from '../../domain/value-objects/team-slug.value-object.js';
import type { TeamOutputDTO } from '../dtos/team-output.dto.js';
import type { UpdateTeamInputDTO } from '../dtos/update-team.dto.js';

/**
 * Caso de uso responsável por atualizar uma equipe.
 *
 * Ele protege a regra de unicidade do slug quando o usuário tenta alterar o
 * slug de uma equipe já existente.
 */
export class UpdateTeamUseCase {
  constructor(private readonly teamRepository: TeamRepository) {}

  public async execute(id: string, input: UpdateTeamInputDTO): Promise<TeamOutputDTO> {
    const team = await this.teamRepository.findById(id);

    if (!team) {
      throw new AppError('Team not found.', 404, 'TEAM_NOT_FOUND', { id });
    }

    const normalizedInput = { ...input };

    if (input.slug !== undefined) {
      const normalizedSlug = TeamSlug.create(input.slug).toString();
      const teamWithSameSlug = await this.teamRepository.findBySlug(normalizedSlug);

      if (teamWithSameSlug && teamWithSameSlug.id !== id) {
        throw new AppError('Team slug already in use.', 409, 'TEAM_SLUG_ALREADY_IN_USE', {
          slug: normalizedSlug
        });
      }

      normalizedInput.slug = normalizedSlug;
    }

    team.update(normalizedInput);
    const updatedTeam = await this.teamRepository.update(team);

    return updatedTeam.toJSON();
  }
}
