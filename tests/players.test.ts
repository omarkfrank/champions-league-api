import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { describe, it } from 'node:test';
import request from 'supertest';
import { app } from '../src/app/app.js';
import { getAdminAuthorizationHeader } from './helpers/authenticated-request.js';

async function createTeamForPlayerTests() {
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(16).slice(2)}`;

  const response = await request(app)
    .post('/api/v1/teams')
      .set('Authorization', await getAdminAuthorizationHeader())
    .send({
      name: `Player Test Team ${uniqueSuffix}`,
      country: 'Spain',
      coach: 'Test Coach',
      stadium: 'Test Stadium',
      foundedYear: 1902
    })
    .expect(201);

  return response.body.data.id as string;
}

describe('Players Module', () => {
  it('should create, list, update and delete a player', async () => {
    const teamId = await createTeamForPlayerTests();

    const createResponse = await request(app)
      .post('/api/v1/players')
      .set('Authorization', await getAdminAuthorizationHeader())
      .send({
        teamId,
        name: 'Vinicius Junior',
        position: 'FORWARD',
        shirtNumber: 7,
        nationality: 'Brazil',
        birthDate: '2000-07-12'
      })
      .expect(201);

    assert.equal(createResponse.body.success, true);
    assert.equal(createResponse.body.data.teamId, teamId);
    assert.equal(createResponse.body.data.position, 'FORWARD');

    const playerId = createResponse.body.data.id as string;

    const findResponse = await request(app).get(`/api/v1/players/${playerId}`).expect(200);

    assert.equal(findResponse.body.data.id, playerId);

    const listResponse = await request(app).get('/api/v1/players').expect(200);

    assert.equal(listResponse.body.success, true);
    assert.ok(listResponse.body.meta.total >= 1);

    const listByTeamResponse = await request(app).get(`/api/v1/teams/${teamId}/players`).expect(200);

    assert.equal(listByTeamResponse.body.success, true);
    assert.equal(listByTeamResponse.body.meta.teamId, teamId);
    assert.ok(listByTeamResponse.body.data.length >= 1);

    const updateResponse = await request(app)
      .put(`/api/v1/players/${playerId}`)
      .set('Authorization', await getAdminAuthorizationHeader())
      .send({
        shirtNumber: 11,
        position: 'FORWARD'
      })
      .expect(200);

    assert.equal(updateResponse.body.data.shirtNumber, 11);

    await request(app).delete(`/api/v1/players/${playerId}`)
      .set('Authorization', await getAdminAuthorizationHeader()).expect(204);

    const notFoundResponse = await request(app).get(`/api/v1/players/${playerId}`).expect(404);

    assert.equal(notFoundResponse.body.success, false);
    assert.equal(notFoundResponse.body.error.code, 'PLAYER_NOT_FOUND');
  });

  it('should not create a player for a non-existent team', async () => {
    const response = await request(app)
      .post('/api/v1/players')
      .set('Authorization', await getAdminAuthorizationHeader())
      .send({
        teamId: randomUUID(),
        name: 'Unknown Player',
        position: 'MIDFIELDER',
        shirtNumber: 8,
        nationality: 'Brazil'
      })
      .expect(404);

    assert.equal(response.body.success, false);
    assert.equal(response.body.error.code, 'TEAM_NOT_FOUND');
  });

  it('should not create two players with the same shirt number in the same team', async () => {
    const teamId = await createTeamForPlayerTests();

    await request(app)
      .post('/api/v1/players')
      .set('Authorization', await getAdminAuthorizationHeader())
      .send({
        teamId,
        name: 'First Player',
        position: 'MIDFIELDER',
        shirtNumber: 10,
        nationality: 'Spain'
      })
      .expect(201);

    const duplicatedResponse = await request(app)
      .post('/api/v1/players')
      .set('Authorization', await getAdminAuthorizationHeader())
      .send({
        teamId,
        name: 'Second Player',
        position: 'FORWARD',
        shirtNumber: 10,
        nationality: 'France'
      })
      .expect(409);

    assert.equal(duplicatedResponse.body.success, false);
    assert.equal(duplicatedResponse.body.error.code, 'SHIRT_NUMBER_IN_USE');
  });

  it('should validate invalid player payload', async () => {
    const response = await request(app)
      .post('/api/v1/players')
      .set('Authorization', await getAdminAuthorizationHeader())
      .send({
        teamId: 'invalid-team-id',
        name: 'A',
        position: 'STRIKER',
        shirtNumber: 120,
        nationality: ''
      })
      .expect(400);

    assert.equal(response.body.success, false);
    assert.equal(response.body.error.code, 'VALIDATION_ERROR');
  });
});
