import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import request from 'supertest';
import { app } from '../src/app/app.js';
import { getAdminAuthorizationHeader } from './helpers/authenticated-request.js';

type StandingResponseItem = {
  position: number;
  teamId: string;
  teamName: string;
  teamSlug: string;
  country: string;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
};

async function createTeamForStandingTests(teamNamePrefix: string) {
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(16).slice(2)}`;

  const response = await request(app)
    .post('/api/v1/teams')
      .set('Authorization', await getAdminAuthorizationHeader())
    .send({
      name: `${teamNamePrefix} ${uniqueSuffix}`,
      country: 'Europe',
      coach: 'Standing Test Coach',
      stadium: 'Standing Test Stadium',
      foundedYear: 1900
    })
    .expect(201);

  return response.body.data.id as string;
}

async function scheduleMatchForStandingTests(homeTeamId: string, awayTeamId: string) {
  const response = await request(app)
    .post('/api/v1/matches')
      .set('Authorization', await getAdminAuthorizationHeader())
    .send({
      homeTeamId,
      awayTeamId,
      stage: 'LEAGUE_PHASE',
      matchday: 1,
      matchDate: '2026-09-17T19:00:00.000Z'
    })
    .expect(201);

  return response.body.data.id as string;
}

async function registerResultForStandingTests(
  matchId: string,
  homeScore: number,
  awayScore: number
) {
  await request(app)
    .patch(`/api/v1/matches/${matchId}/result`)
      .set('Authorization', await getAdminAuthorizationHeader())
    .send({ homeScore, awayScore })
    .expect(200);
}

function findStanding(
  standings: StandingResponseItem[],
  teamId: string
): StandingResponseItem {
  const standing = standings.find((item) => item.teamId === teamId);

  assert.ok(standing, `Standing row not found for team ${teamId}`);

  return standing;
}

describe('Standings Module', () => {
  it('should calculate standings from finished matches', async () => {
    const teamAId = await createTeamForStandingTests('Standing Team A');
    const teamBId = await createTeamForStandingTests('Standing Team B');
    const teamCId = await createTeamForStandingTests('Standing Team C');

    const matchABId = await scheduleMatchForStandingTests(teamAId, teamBId);
    const matchCAId = await scheduleMatchForStandingTests(teamCId, teamAId);
    const matchBCId = await scheduleMatchForStandingTests(teamBId, teamCId);

    await registerResultForStandingTests(matchABId, 2, 0);
    await registerResultForStandingTests(matchCAId, 3, 1);
    await registerResultForStandingTests(matchBCId, 2, 2);

    const response = await request(app).get('/api/v1/standings').expect(200);

    assert.equal(response.body.success, true);
    assert.ok(response.body.meta.total >= 3);

    const standings = response.body.data as StandingResponseItem[];
    const teamAStanding = findStanding(standings, teamAId);
    const teamBStanding = findStanding(standings, teamBId);
    const teamCStanding = findStanding(standings, teamCId);

    assert.equal(teamCStanding.points, 4);
    assert.equal(teamCStanding.played, 2);
    assert.equal(teamCStanding.wins, 1);
    assert.equal(teamCStanding.draws, 1);
    assert.equal(teamCStanding.goalDifference, 2);

    assert.equal(teamAStanding.points, 3);
    assert.equal(teamAStanding.played, 2);
    assert.equal(teamAStanding.wins, 1);
    assert.equal(teamAStanding.losses, 1);

    assert.equal(teamBStanding.points, 1);
    assert.equal(teamBStanding.played, 2);
    assert.equal(teamBStanding.draws, 1);
    assert.equal(teamBStanding.losses, 1);

    assert.ok(teamCStanding.position < teamAStanding.position);
    assert.ok(teamAStanding.position < teamBStanding.position);
  });

  it('should include teams without finished matches with zero statistics', async () => {
    const idleTeamId = await createTeamForStandingTests('Idle Standing Team');

    const response = await request(app).get('/api/v1/standings').expect(200);
    const standings = response.body.data as StandingResponseItem[];
    const idleTeamStanding = findStanding(standings, idleTeamId);

    assert.equal(idleTeamStanding.played, 0);
    assert.equal(idleTeamStanding.wins, 0);
    assert.equal(idleTeamStanding.draws, 0);
    assert.equal(idleTeamStanding.losses, 0);
    assert.equal(idleTeamStanding.goalsFor, 0);
    assert.equal(idleTeamStanding.goalsAgainst, 0);
    assert.equal(idleTeamStanding.goalDifference, 0);
    assert.equal(idleTeamStanding.points, 0);
  });

  it('should ignore scheduled matches when calculating standings', async () => {
    const homeTeamId = await createTeamForStandingTests('Scheduled Only Home Team');
    const awayTeamId = await createTeamForStandingTests('Scheduled Only Away Team');

    await scheduleMatchForStandingTests(homeTeamId, awayTeamId);

    const response = await request(app).get('/api/v1/standings').expect(200);
    const standings = response.body.data as StandingResponseItem[];
    const homeStanding = findStanding(standings, homeTeamId);
    const awayStanding = findStanding(standings, awayTeamId);

    assert.equal(homeStanding.played, 0);
    assert.equal(homeStanding.points, 0);
    assert.equal(awayStanding.played, 0);
    assert.equal(awayStanding.points, 0);
  });
});
