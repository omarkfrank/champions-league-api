import { teamRepository } from '../teams/teams.container.js';
import { CreatePlayerUseCase } from './application/use-cases/create-player.use-case.js';
import { DeletePlayerUseCase } from './application/use-cases/delete-player.use-case.js';
import { FindPlayerByIdUseCase } from './application/use-cases/find-player-by-id.use-case.js';
import { FindPlayersByTeamUseCase } from './application/use-cases/find-players-by-team.use-case.js';
import { ListPlayersUseCase } from './application/use-cases/list-players.use-case.js';
import { UpdatePlayerUseCase } from './application/use-cases/update-player.use-case.js';
import { InMemoryPlayerRepository } from './infrastructure/repositories/in-memory-player.repository.js';
import { PlayerController } from './presentation/player.controller.js';

/**
 * Composition Root do módulo Players.
 *
 * Este arquivo monta as dependências do módulo. O Player depende do contrato de
 * equipes para validar vínculos, mas o controller não precisa saber como os
 * repositórios são criados.
 */
export const playerRepository = new InMemoryPlayerRepository();

const createPlayerUseCase = new CreatePlayerUseCase(playerRepository, teamRepository);
const listPlayersUseCase = new ListPlayersUseCase(playerRepository);
const findPlayerByIdUseCase = new FindPlayerByIdUseCase(playerRepository);
const findPlayersByTeamUseCase = new FindPlayersByTeamUseCase(playerRepository, teamRepository);
const updatePlayerUseCase = new UpdatePlayerUseCase(playerRepository, teamRepository);
const deletePlayerUseCase = new DeletePlayerUseCase(playerRepository);

export const playerController = new PlayerController(
  createPlayerUseCase,
  listPlayersUseCase,
  findPlayerByIdUseCase,
  findPlayersByTeamUseCase,
  updatePlayerUseCase,
  deletePlayerUseCase
);
