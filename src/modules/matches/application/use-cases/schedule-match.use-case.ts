import { AppError } from '../../../../shared/errors/app-error.js';
import type { TeamRepository } from '../../../teams/domain/team.repository.js';
import { Match } from '../../domain/match.entity.js';
import type { MatchRepository } from '../../domain/match.repository.js';
import type { CreateMatchInputDTO } from '../dtos/create-match.dto.js';
import type { MatchOutputDTO } from '../dtos/match-output.dto.js';

/**
 * Caso de uso responsável por agendar uma partida.
 *
 * Regras aplicadas:
 * - mandante e visitante precisam ser equipes existentes;
 * - uma equipe não pode jogar contra ela mesma;
 * - a partida nasce com status SCHEDULED dentro da entidade de domínio.
 */
export class ScheduleMatchUseCase {
  constructor(
    private readonly matchRepository: MatchRepository,
    private readonly teamRepository: TeamRepository
  ) {}

  public async execute(input: CreateMatchInputDTO): Promise<MatchOutputDTO> {
    if (input.homeTeamId === input.awayTeamId) {
      throw new AppError('A team cannot play against itself.', 409, 'MATCH_WITH_SAME_TEAM', {
        homeTeamId: input.homeTeamId,
        awayTeamId: input.awayTeamId
      });
    }

    const [homeTeam, awayTeam] = await Promise.all([
      this.teamRepository.findById(input.homeTeamId),
      this.teamRepository.findById(input.awayTeamId)
    ]);

    if (!homeTeam) {
      throw new AppError('Home team not found.', 404, 'HOME_TEAM_NOT_FOUND', {
        homeTeamId: input.homeTeamId
      });
    }

    if (!awayTeam) {
      throw new AppError('Away team not found.', 404, 'AWAY_TEAM_NOT_FOUND', {
        awayTeamId: input.awayTeamId
      });
    }

    const match = Match.create(input);
    const createdMatch = await this.matchRepository.create(match);

    return createdMatch.toJSON();
  }
}
