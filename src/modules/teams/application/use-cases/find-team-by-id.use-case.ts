import { AppError } from '../../../../shared/errors/app-error.js';
import type { TeamRepository } from '../../domain/team.repository.js';
import type { TeamOutputDTO } from '../dtos/team-output.dto.js';

/**
 * Caso de uso responsável por buscar uma equipe pelo identificador único.
 */
export class FindTeamByIdUseCase {
  constructor(private readonly teamRepository: TeamRepository) {}

  public async execute(id: string): Promise<TeamOutputDTO> {
    const team = await this.teamRepository.findById(id);

    if (!team) {
      throw new AppError('Team not found.', 404, 'TEAM_NOT_FOUND', { id });
    }

    return team.toJSON();
  }
}
