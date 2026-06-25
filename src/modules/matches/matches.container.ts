import { teamRepository } from '../teams/teams.container.js';
import { DeleteMatchUseCase } from './application/use-cases/delete-match.use-case.js';
import { FindMatchByIdUseCase } from './application/use-cases/find-match-by-id.use-case.js';
import { ListMatchesUseCase } from './application/use-cases/list-matches.use-case.js';
import { RegisterMatchResultUseCase } from './application/use-cases/register-match-result.use-case.js';
import { ScheduleMatchUseCase } from './application/use-cases/schedule-match.use-case.js';
import { InMemoryMatchRepository } from './infrastructure/repositories/in-memory-match.repository.js';
import { MatchController } from './presentation/match.controller.js';

/**
 * Composition Root do módulo Matches.
 *
 * Centraliza a criação das dependências. O módulo de partidas usa o repositório
 * de equipes para validar se mandante e visitante existem, mas essa dependência
 * fica nos casos de uso, não no controller.
 */
export const matchRepository = new InMemoryMatchRepository();

const scheduleMatchUseCase = new ScheduleMatchUseCase(matchRepository, teamRepository);
const listMatchesUseCase = new ListMatchesUseCase(matchRepository);
const findMatchByIdUseCase = new FindMatchByIdUseCase(matchRepository);
const registerMatchResultUseCase = new RegisterMatchResultUseCase(matchRepository);
const deleteMatchUseCase = new DeleteMatchUseCase(matchRepository);

export const matchController = new MatchController(
  scheduleMatchUseCase,
  listMatchesUseCase,
  findMatchByIdUseCase,
  registerMatchResultUseCase,
  deleteMatchUseCase
);
