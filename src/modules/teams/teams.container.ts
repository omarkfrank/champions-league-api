import { CreateTeamUseCase } from './application/use-cases/create-team.use-case.js';
import { DeleteTeamUseCase } from './application/use-cases/delete-team.use-case.js';
import { FindTeamByIdUseCase } from './application/use-cases/find-team-by-id.use-case.js';
import { ListTeamsUseCase } from './application/use-cases/list-teams.use-case.js';
import { UpdateTeamUseCase } from './application/use-cases/update-team.use-case.js';
import { InMemoryTeamRepository } from './infrastructure/repositories/in-memory-team.repository.js';
import { TeamController } from './presentation/team.controller.js';

/**
 * Composition Root do módulo Teams.
 *
 * Este arquivo centraliza a criação das dependências do módulo. Isso evita que
 * controllers ou rotas saibam como instanciar repositórios e casos de uso.
 */
export const teamRepository = new InMemoryTeamRepository();

const createTeamUseCase = new CreateTeamUseCase(teamRepository);
const listTeamsUseCase = new ListTeamsUseCase(teamRepository);
const findTeamByIdUseCase = new FindTeamByIdUseCase(teamRepository);
const updateTeamUseCase = new UpdateTeamUseCase(teamRepository);
const deleteTeamUseCase = new DeleteTeamUseCase(teamRepository);

export const teamController = new TeamController(
  createTeamUseCase,
  listTeamsUseCase,
  findTeamByIdUseCase,
  updateTeamUseCase,
  deleteTeamUseCase
);
