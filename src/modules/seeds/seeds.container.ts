import { matchRepository } from '../matches/matches.container.js';
import { playerRepository } from '../players/players.container.js';
import { teamRepository } from '../teams/teams.container.js';
import { SeedChampionsLeagueUseCase } from './application/use-cases/seed-champions-league.use-case.js';
import { SeedController } from './presentation/seed.controller.js';

/**
 * Composition Root do módulo Seeds.
 *
 * O módulo usa os mesmos repositórios em memória dos módulos principais. Assim,
 * quando a seed é executada, os endpoints de Teams, Players, Matches e Standings
 * passam a enxergar os dados imediatamente no mesmo processo da API.
 */
const seedChampionsLeagueUseCase = new SeedChampionsLeagueUseCase(
  teamRepository,
  playerRepository,
  matchRepository
);

export const seedController = new SeedController(seedChampionsLeagueUseCase);
