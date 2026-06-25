import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { describe, it } from 'node:test';
import request from 'supertest';
import { app } from '../src/app/app.js';
import { getAdminAuthorizationHeader } from './helpers/authenticated-request.js';

async function createTeamForMatchTests(teamNamePrefix: string) {
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(16).slice(2)}`;

  const response = await request(app)
    .post('/api/v1/teams')
      .set('Authorization', await getAdminAuthorizationHeader())
    .send({
      name: `${teamNamePrefix} ${uniqueSuffix}`,
      country: 'Spain',
      coach: 'Test Coach',
      stadium: 'Test Stadium',
      foundedYear: 1902
    })
    .expect(201);

  return response.body.data.id as string;
}

async function createMatchForMatchTests() {
  const homeTeamId = await createTeamForMatchTests('Home Match Test Team');
  const awayTeamId = await createTeamForMatchTests('Away Match Test Team');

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

  return {
    homeTeamId,
    awayTeamId,
    matchId: response.body.data.id as string
  };
}

describe('Matches Module', () => {
  it('should schedule, list, find, register result and delete a match', async () => {
    const homeTeamId = await createTeamForMatchTests('Real Madrid Match Test');
    const awayTeamId = await createTeamForMatchTests('Liverpool Match Test');

    const createResponse = await request(app)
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

    assert.equal(createResponse.body.success, true);
    assert.equal(createResponse.body.data.homeTeamId, homeTeamId);
    assert.equal(createResponse.body.data.awayTeamId, awayTeamId);
    assert.equal(createResponse.body.data.status, 'SCHEDULED');

    const matchId = createResponse.body.data.id as string;

    const findResponse = await request(app).get(`/api/v1/matches/${matchId}`).expect(200);

    assert.equal(findResponse.body.data.id, matchId);

    const listResponse = await request(app).get('/api/v1/matches').expect(200);

    assert.equal(listResponse.body.success, true);
    assert.ok(listResponse.body.meta.total >= 1);

    const resultResponse = await request(app)
      .patch(`/api/v1/matches/${matchId}/result`)
      .set('Authorization', await getAdminAuthorizationHeader())
      .send({
        homeScore: 3,
        awayScore: 1
      })
      .expect(200);

    assert.equal(resultResponse.body.data.status, 'FINISHED');
    assert.equal(resultResponse.body.data.homeScore, 3);
    assert.equal(resultResponse.body.data.awayScore, 1);

    const finishedMatchesResponse = await request(app)
      .get('/api/v1/matches?status=FINISHED')
      .expect(200);

    assert.equal(finishedMatchesResponse.body.success, true);
    assert.equal(finishedMatchesResponse.body.meta.status, 'FINISHED');
    assert.ok(finishedMatchesResponse.body.data.some((match: { id: string }) => match.id === matchId));

    await request(app).delete(`/api/v1/matches/${matchId}`)
      .set('Authorization', await getAdminAuthorizationHeader()).expect(204);

    const notFoundResponse = await request(app).get(`/api/v1/matches/${matchId}`).expect(404);

    assert.equal(notFoundResponse.body.success, false);
    assert.equal(notFoundResponse.body.error.code, 'MATCH_NOT_FOUND');
  });

  it('should not schedule a match with the same team as home and away', async () => {
    const teamId = await createTeamForMatchTests('Same Team Match Test');

    const response = await request(app)
      .post('/api/v1/matches')
      .set('Authorization', await getAdminAuthorizationHeader())
      .send({
        homeTeamId: teamId,
        awayTeamId: teamId,
        stage: 'LEAGUE_PHASE',
        matchday: 2,
        matchDate: '2026-09-18T19:00:00.000Z'
      })
      .expect(409);

    assert.equal(response.body.success, false);
    assert.equal(response.body.error.code, 'MATCH_WITH_SAME_TEAM');
  });

  it('should not schedule a match with non-existent teams', async () => {
    const response = await request(app)
      .post('/api/v1/matches')
      .set('Authorization', await getAdminAuthorizationHeader())
      .send({
        homeTeamId: randomUUID(),
        awayTeamId: randomUUID(),
        stage: 'LEAGUE_PHASE',
        matchday: 3,
        matchDate: '2026-09-19T19:00:00.000Z'
      })
      .expect(404);

    assert.equal(response.body.success, false);
    assert.equal(response.body.error.code, 'HOME_TEAM_NOT_FOUND');
  });

  it('should validate invalid match payload', async () => {
    const response = await request(app)
      .post('/api/v1/matches')
      .set('Authorization', await getAdminAuthorizationHeader())
      .send({
        homeTeamId: 'invalid-home-team-id',
        awayTeamId: 'invalid-away-team-id',
        stage: 'UNKNOWN_STAGE',
        matchday: 0,
        matchDate: 'invalid-date'
      })
      .expect(400);

    assert.equal(response.body.success, false);
    assert.equal(response.body.error.code, 'VALIDATION_ERROR');
  });

  it('should not register result for a non-existent match', async () => {
    const response = await request(app)
      .patch(`/api/v1/matches/${randomUUID()}/result`)
      .set('Authorization', await getAdminAuthorizationHeader())
      .send({
        homeScore: 1,
        awayScore: 1
      })
      .expect(404);

    assert.equal(response.body.success, false);
    assert.equal(response.body.error.code, 'MATCH_NOT_FOUND');
  });

  it('should validate invalid match result payload', async () => {
    const { matchId } = await createMatchForMatchTests();

    const response = await request(app)
      .patch(`/api/v1/matches/${matchId}/result`)
      .set('Authorization', await getAdminAuthorizationHeader())
      .send({
        homeScore: -1,
        awayScore: 100
      })
      .expect(400);

    assert.equal(response.body.success, false);
    assert.equal(response.body.error.code, 'VALIDATION_ERROR');
  });
});
