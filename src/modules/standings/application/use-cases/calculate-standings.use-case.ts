import type { MatchRepository } from '../../../matches/domain/match.repository.js';
import type { TeamRepository } from '../../../teams/domain/team.repository.js';
import { StandingRow } from '../../domain/standing-row.entity.js';
import type { StandingOutputDTO } from '../dtos/standing-output.dto.js';

/**
 * Caso de uso responsável por calcular a classificação da Champions League.
 *
 * Decisão arquitetural:
 * - a classificação não é salva em banco nesta etapa;
 * - ela é derivada das partidas com status FINISHED;
 * - isso evita duplicação de dados e mantém a tabela sempre coerente com os
 *   resultados registrados no módulo Matches.
 */
export class CalculateStandingsUseCase {
  constructor(
    private readonly teamRepository: TeamRepository,
    private readonly matchRepository: MatchRepository
  ) {}

  public async execute(): Promise<StandingOutputDTO[]> {
    const teams = await this.teamRepository.findAll();
    const finishedMatches = await this.matchRepository.findAll('FINISHED');

    const standingsByTeamId = new Map<string, StandingRow>();

    for (const team of teams) {
      const teamJSON = team.toJSON();

      standingsByTeamId.set(
        team.id,
        StandingRow.createEmpty({
          teamId: team.id,
          teamName: team.name,
          teamSlug: team.slug,
          country: teamJSON.country
        })
      );
    }

    for (const match of finishedMatches) {
      const matchJSON = match.toJSON();

      if (matchJSON.homeScore === undefined || matchJSON.awayScore === undefined) {
        continue;
      }

      const homeStanding = standingsByTeamId.get(matchJSON.homeTeamId);
      const awayStanding = standingsByTeamId.get(matchJSON.awayTeamId);

      if (!homeStanding || !awayStanding) {
        continue;
      }

      homeStanding.registerMatch(matchJSON.homeScore, matchJSON.awayScore);
      awayStanding.registerMatch(matchJSON.awayScore, matchJSON.homeScore);
    }

    return Array.from(standingsByTeamId.values())
      .sort((currentTeam, nextTeam) => {
        if (nextTeam.points !== currentTeam.points) {
          return nextTeam.points - currentTeam.points;
        }

        if (nextTeam.goalDifference !== currentTeam.goalDifference) {
          return nextTeam.goalDifference - currentTeam.goalDifference;
        }

        if (nextTeam.goalsFor !== currentTeam.goalsFor) {
          return nextTeam.goalsFor - currentTeam.goalsFor;
        }

        return currentTeam.teamName.localeCompare(nextTeam.teamName);
      })
      .map((standing, index) => ({
        position: index + 1,
        ...standing.toJSON()
      }));
  }
}
