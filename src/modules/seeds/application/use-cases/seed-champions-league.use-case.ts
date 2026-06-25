import { AppError } from '../../../../shared/errors/app-error.js';
import { Match } from '../../../matches/domain/match.entity.js';
import type { MatchRepository } from '../../../matches/domain/match.repository.js';
import { Player } from '../../../players/domain/player.entity.js';
import type { PlayerRepository } from '../../../players/domain/player.repository.js';
import { Team } from '../../../teams/domain/team.entity.js';
import type { TeamRepository } from '../../../teams/domain/team.repository.js';
import {
  championsLeagueSeedMatches,
  championsLeagueSeedPlayers,
  championsLeagueSeedTeams
} from '../../data/champions-league.seed.js';
import type { SeedOutputDTO } from '../dtos/seed-output.dto.js';

/**
 * Caso de uso responsável por popular a API com dados de demonstração.
 *
 * Regras importantes:
 * - a seed é idempotente, ou seja, pode ser executada mais de uma vez;
 * - equipes são identificadas pelo slug;
 * - jogadores são evitados por número de camisa dentro da mesma equipe;
 * - partidas são evitadas por combinação de mandante, visitante, fase e rodada;
 * - resultados presentes no dataset transformam a partida em FINISHED.
 */
export class SeedChampionsLeagueUseCase {
  constructor(
    private readonly teamRepository: TeamRepository,
    private readonly playerRepository: PlayerRepository,
    private readonly matchRepository: MatchRepository
  ) {}

  public async execute(): Promise<SeedOutputDTO> {
    const teamIdsByKey = new Map<string, string>();

    const summary = {
      teams: {
        created: 0,
        skipped: 0,
        total: championsLeagueSeedTeams.length
      },
      players: {
        created: 0,
        skipped: 0,
        total: championsLeagueSeedPlayers.length
      },
      matches: {
        created: 0,
        updatedWithResult: 0,
        skipped: 0,
        total: championsLeagueSeedMatches.length
      }
    };

    for (const seedTeam of championsLeagueSeedTeams) {
      const existingTeam = await this.teamRepository.findBySlug(seedTeam.slug);

      if (existingTeam) {
        teamIdsByKey.set(seedTeam.key, existingTeam.id);
        summary.teams.skipped += 1;
        continue;
      }

      const team = Team.create({
        name: seedTeam.name,
        slug: seedTeam.slug,
        country: seedTeam.country,
        coach: seedTeam.coach,
        stadium: seedTeam.stadium,
        foundedYear: seedTeam.foundedYear
      });

      const createdTeam = await this.teamRepository.create(team);
      teamIdsByKey.set(seedTeam.key, createdTeam.id);
      summary.teams.created += 1;
    }

    for (const seedPlayer of championsLeagueSeedPlayers) {
      const teamId = teamIdsByKey.get(seedPlayer.teamKey);

      if (!teamId) {
        throw new AppError('Seed team reference not found.', 500, 'SEED_TEAM_REFERENCE_NOT_FOUND', {
          teamKey: seedPlayer.teamKey
        });
      }

      const existingPlayerWithShirtNumber = await this.playerRepository.findByTeamIdAndShirtNumber(
        teamId,
        seedPlayer.shirtNumber
      );

      if (existingPlayerWithShirtNumber) {
        summary.players.skipped += 1;
        continue;
      }

      const player = Player.create({
        teamId,
        name: seedPlayer.name,
        position: seedPlayer.position,
        shirtNumber: seedPlayer.shirtNumber,
        nationality: seedPlayer.nationality,
        birthDate: seedPlayer.birthDate
      });

      await this.playerRepository.create(player);
      summary.players.created += 1;
    }

    for (const seedMatch of championsLeagueSeedMatches) {
      const homeTeamId = teamIdsByKey.get(seedMatch.homeTeamKey);
      const awayTeamId = teamIdsByKey.get(seedMatch.awayTeamKey);

      if (!homeTeamId || !awayTeamId) {
        throw new AppError('Seed match team reference not found.', 500, 'SEED_MATCH_REFERENCE_NOT_FOUND', {
          homeTeamKey: seedMatch.homeTeamKey,
          awayTeamKey: seedMatch.awayTeamKey
        });
      }

      const allMatches = await this.matchRepository.findAll();
      const existingMatch = allMatches.find((match) => {
        const matchJson = match.toJSON();

        return (
          matchJson.homeTeamId === homeTeamId &&
          matchJson.awayTeamId === awayTeamId &&
          matchJson.stage === seedMatch.stage &&
          matchJson.matchday === seedMatch.matchday
        );
      });

      if (existingMatch) {
        if (seedMatch.result && existingMatch.status !== 'FINISHED') {
          existingMatch.registerResult(seedMatch.result);
          await this.matchRepository.update(existingMatch);
          summary.matches.updatedWithResult += 1;
          continue;
        }

        summary.matches.skipped += 1;
        continue;
      }

      const match = Match.create({
        homeTeamId,
        awayTeamId,
        stage: seedMatch.stage,
        matchday: seedMatch.matchday,
        matchDate: seedMatch.matchDate
      });

      if (seedMatch.result) {
        match.registerResult(seedMatch.result);
        summary.matches.updatedWithResult += 1;
      }

      await this.matchRepository.create(match);
      summary.matches.created += 1;
    }

    return {
      message: 'Champions League development seed executed successfully.',
      ...summary,
      availableEndpoints: [
        'GET /api/v1/teams',
        'GET /api/v1/players',
        'GET /api/v1/matches',
        'GET /api/v1/matches?status=FINISHED',
        'GET /api/v1/standings'
      ]
    };
  }
}
