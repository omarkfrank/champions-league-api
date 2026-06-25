import { matchRepository } from '../matches/matches.container.js';
import { teamRepository } from '../teams/teams.container.js';
import { CalculateStandingsUseCase } from './application/use-cases/calculate-standings.use-case.js';
import { StandingController } from './presentation/standing.controller.js';

/**
 * Composition Root do módulo Standings.
 *
 * Centraliza a criação das dependências do módulo. O cálculo da classificação
 * depende dos repositórios de Teams e Matches, mas essa dependência fica no
 * caso de uso, não na rota e não no controller.
 */
const calculateStandingsUseCase = new CalculateStandingsUseCase(teamRepository, matchRepository);

export const standingController = new StandingController(calculateStandingsUseCase);
