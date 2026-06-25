import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { describe, it } from 'node:test';
import { AppError } from '../src/shared/errors/app-error.js';
import { RegisterMatchResultUseCase } from '../src/modules/matches/application/use-cases/register-match-result.use-case.js';
import { ScheduleMatchUseCase } from '../src/modules/matches/application/use-cases/schedule-match.use-case.js';
import { InMemoryMatchRepository } from '../src/modules/matches/infrastructure/repositories/in-memory-match.repository.js';
import { CreatePlayerUseCase } from '../src/modules/players/application/use-cases/create-player.use-case.js';
import { InMemoryPlayerRepository } from '../src/modules/players/infrastructure/repositories/in-memory-player.repository.js';
import { CalculateStandingsUseCase } from '../src/modules/standings/application/use-cases/calculate-standings.use-case.js';
import { CreateTeamUseCase } from '../src/modules/teams/application/use-cases/create-team.use-case.js';
import { InMemoryTeamRepository } from '../src/modules/teams/infrastructure/repositories/in-memory-team.repository.js';

async function createTeam(name: string, teamRepository: InMemoryTeamRepository) {
  const createTeamUseCase = new CreateTeamUseCase(teamRepository);

  return createTeamUseCase.execute({
    name,
    country: 'Europe',
    coach: `${name} Coach`,
    stadium: `${name} Stadium`,
    foundedYear: 1900
  });
}

async function assertAppError(
  action: () => Promise<unknown>,
  expectedCode: string,
  expectedStatusCode: number
): Promise<void> {
  await assert.rejects(
    action,
    (error: unknown) => {
      assert.ok(error instanceof AppError);
      assert.equal(error.code, expectedCode);
      assert.equal(error.statusCode, expectedStatusCode);
      return true;
    }
  );
}

/**
 * Testes de casos de uso.
 *
 * Aqui validamos regras de aplicação sem passar pela camada HTTP. Isso comprova
 * que os controllers apenas orquestram entrada/saída e que as regras reais
 * permanecem isoladas em use cases, como esperado em uma arquitetura limpa.
 */
describe('Application Use Cases', () => {
  it('should create a team and block duplicated slug', async () => {
    const teamRepository = new InMemoryTeamRepository();
    const createTeamUseCase = new CreateTeamUseCase(teamRepository);

    const createdTeam = await createTeamUseCase.execute({
      name: 'Manchester City',
      country: 'England',
      coach: 'Pep Guardiola',
      stadium: 'Etihad Stadium',
      foundedYear: 1880
    });

    assert.equal(createdTeam.slug, 'manchester-city');

    await assertAppError(
      () =>
        createTeamUseCase.execute({
          name: 'Manchester City',
          country: 'England',
          coach: 'Other Coach',
          stadium: 'Other Stadium'
        }),
      'TEAM_ALREADY_EXISTS',
      409
    );
  });

  it('should create a player only for an existing team', async () => {
    const teamRepository = new InMemoryTeamRepository();
    const playerRepository = new InMemoryPlayerRepository();
    const createPlayerUseCase = new CreatePlayerUseCase(playerRepository, teamRepository);
    const team = await createTeam('Barcelona Player UseCase Team', teamRepository);

    const player = await createPlayerUseCase.execute({
      teamId: team.id,
      name: 'Lamine Yamal',
      position: 'FORWARD',
      shirtNumber: 19,
      nationality: 'Spain'
    });

    assert.equal(player.teamId, team.id);
    assert.equal(player.shirtNumber, 19);

    await assertAppError(
      () =>
        createPlayerUseCase.execute({
          teamId: randomUUID(),
          name: 'Invalid Player',
          position: 'MIDFIELDER',
          shirtNumber: 8,
          nationality: 'Portugal'
        }),
      'TEAM_NOT_FOUND',
      404
    );
  });

  it('should block duplicated shirt number in the same team', async () => {
    const teamRepository = new InMemoryTeamRepository();
    const playerRepository = new InMemoryPlayerRepository();
    const createPlayerUseCase = new CreatePlayerUseCase(playerRepository, teamRepository);
    const team = await createTeam('Shirt Number UseCase Team', teamRepository);

    await createPlayerUseCase.execute({
      teamId: team.id,
      name: 'Player One',
      position: 'FORWARD',
      shirtNumber: 9,
      nationality: 'France'
    });

    await assertAppError(
      () =>
        createPlayerUseCase.execute({
          teamId: team.id,
          name: 'Player Two',
          position: 'FORWARD',
          shirtNumber: 9,
          nationality: 'France'
        }),
      'SHIRT_NUMBER_IN_USE',
      409
    );
  });

  it('should schedule a match and block same-team matches', async () => {
    const teamRepository = new InMemoryTeamRepository();
    const matchRepository = new InMemoryMatchRepository();
    const scheduleMatchUseCase = new ScheduleMatchUseCase(matchRepository, teamRepository);
    const homeTeam = await createTeam('Home UseCase Team', teamRepository);
    const awayTeam = await createTeam('Away UseCase Team', teamRepository);

    const match = await scheduleMatchUseCase.execute({
      homeTeamId: homeTeam.id,
      awayTeamId: awayTeam.id,
      stage: 'LEAGUE_PHASE',
      matchday: 1,
      matchDate: '2026-09-17T19:00:00.000Z'
    });

    assert.equal(match.status, 'SCHEDULED');
    assert.equal(match.homeTeamId, homeTeam.id);
    assert.equal(match.awayTeamId, awayTeam.id);

    await assertAppError(
      () =>
        scheduleMatchUseCase.execute({
          homeTeamId: homeTeam.id,
          awayTeamId: homeTeam.id,
          stage: 'LEAGUE_PHASE',
          matchday: 2,
          matchDate: '2026-09-18T19:00:00.000Z'
        }),
      'MATCH_WITH_SAME_TEAM',
      409
    );
  });

  it('should register match result and expose it to standings calculation', async () => {
    const teamRepository = new InMemoryTeamRepository();
    const matchRepository = new InMemoryMatchRepository();
    const scheduleMatchUseCase = new ScheduleMatchUseCase(matchRepository, teamRepository);
    const registerMatchResultUseCase = new RegisterMatchResultUseCase(matchRepository);
    const calculateStandingsUseCase = new CalculateStandingsUseCase(teamRepository, matchRepository);

    const realMadrid = await createTeam('Real Madrid UseCase Standing', teamRepository);
    const borussia = await createTeam('Borussia Dortmund UseCase Standing', teamRepository);

    const match = await scheduleMatchUseCase.execute({
      homeTeamId: realMadrid.id,
      awayTeamId: borussia.id,
      stage: 'FINAL',
      matchday: 13,
      matchDate: '2026-06-01T19:00:00.000Z'
    });

    const finishedMatch = await registerMatchResultUseCase.execute(match.id, {
      homeScore: 2,
      awayScore: 0
    });

    assert.equal(finishedMatch.status, 'FINISHED');
    assert.equal(finishedMatch.homeScore, 2);
    assert.equal(finishedMatch.awayScore, 0);

    const standings = await calculateStandingsUseCase.execute();
    const leader = standings[0];
    const secondPlace = standings[1];

    assert.ok(leader);
    assert.ok(secondPlace);
    assert.equal(leader.teamId, realMadrid.id);
    assert.equal(leader.points, 3);
    assert.equal(leader.goalDifference, 2);
    assert.equal(secondPlace.teamId, borussia.id);
    assert.equal(secondPlace.points, 0);
    assert.equal(secondPlace.goalDifference, -2);
  });

  it('should sort standings by points, goal difference, goals for and team name', async () => {
    const teamRepository = new InMemoryTeamRepository();
    const matchRepository = new InMemoryMatchRepository();
    const scheduleMatchUseCase = new ScheduleMatchUseCase(matchRepository, teamRepository);
    const registerMatchResultUseCase = new RegisterMatchResultUseCase(matchRepository);
    const calculateStandingsUseCase = new CalculateStandingsUseCase(teamRepository, matchRepository);

    const alpha = await createTeam('Alpha Tie Breaker Team', teamRepository);
    const beta = await createTeam('Beta Tie Breaker Team', teamRepository);
    const gamma = await createTeam('Gamma Tie Breaker Team', teamRepository);

    const alphaVsGamma = await scheduleMatchUseCase.execute({
      homeTeamId: alpha.id,
      awayTeamId: gamma.id,
      stage: 'LEAGUE_PHASE',
      matchday: 1,
      matchDate: '2026-09-17T19:00:00.000Z'
    });

    const betaVsGamma = await scheduleMatchUseCase.execute({
      homeTeamId: beta.id,
      awayTeamId: gamma.id,
      stage: 'LEAGUE_PHASE',
      matchday: 2,
      matchDate: '2026-09-18T19:00:00.000Z'
    });

    await registerMatchResultUseCase.execute(alphaVsGamma.id, { homeScore: 1, awayScore: 0 });
    await registerMatchResultUseCase.execute(betaVsGamma.id, { homeScore: 3, awayScore: 0 });

    const standings = await calculateStandingsUseCase.execute();

    assert.equal(standings[0]?.teamId, beta.id);
    assert.equal(standings[1]?.teamId, alpha.id);
    assert.equal(standings[2]?.teamId, gamma.id);
  });
});
