import { AppError } from '../../../../shared/errors/app-error.js';
import type { TeamRepository } from '../../domain/team.repository.js';

/**
 * Caso de uso responsável por remover uma equipe.
 *
 * Nesta etapa usamos remoção física em memória. Em uma evolução com banco de
 * dados, este caso de uso pode virar soft delete sem alterar a rota HTTP.
 */
export class DeleteTeamUseCase {
  constructor(private readonly teamRepository: TeamRepository) {}

  public async execute(id: string): Promise<void> {
    const team = await this.teamRepository.findById(id);

    if (!team) {
      throw new AppError('Team not found.', 404, 'TEAM_NOT_FOUND', { id });
    }

    await this.teamRepository.delete(id);
  }
}
