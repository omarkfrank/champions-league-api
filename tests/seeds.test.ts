import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import request from 'supertest';
import { app } from '../src/app/app.js';
import { getAdminAuthorizationHeader } from './helpers/authenticated-request.js';

type SeedResponse = {
  teams: {
    created: number;
    skipped: number;
    total: number;
  };
  players: {
    created: number;
    skipped: number;
    total: number;
  };
  matches: {
    created: number;
    updatedWithResult: number;
    skipped: number;
    total: number;
  };
};

describe('Seeds Module', () => {
  it('should seed Champions League demo data', async () => {
    const response = await request(app).post('/api/v1/seeds/champions-league')
      .set('Authorization', await getAdminAuthorizationHeader()).expect(201);

    assert.equal(response.body.success, true);

    const seedResult = response.body.data as SeedResponse;

    assert.equal(seedResult.teams.total, 6);
    assert.equal(seedResult.players.total, 12);
    assert.equal(seedResult.matches.total, 5);
    assert.ok(seedResult.teams.created + seedResult.teams.skipped >= 6);
    assert.ok(seedResult.players.created + seedResult.players.skipped >= 12);
    assert.ok(
      seedResult.matches.created + seedResult.matches.skipped + seedResult.matches.updatedWithResult >=
        5
    );

    const teamsResponse = await request(app).get('/api/v1/teams').expect(200);
    const playersResponse = await request(app).get('/api/v1/players').expect(200);
    const standingsResponse = await request(app).get('/api/v1/standings').expect(200);

    assert.ok(teamsResponse.body.meta.total >= 6);
    assert.ok(playersResponse.body.meta.total >= 12);
    assert.ok(standingsResponse.body.meta.total >= 6);
  });

  it('should be idempotent when executed more than once', async () => {
    await request(app).post('/api/v1/seeds/champions-league')
      .set('Authorization', await getAdminAuthorizationHeader()).expect(201);
    const secondResponse = await request(app).post('/api/v1/seeds/champions-league')
      .set('Authorization', await getAdminAuthorizationHeader()).expect(201);

    const seedResult = secondResponse.body.data as SeedResponse;

    assert.equal(seedResult.teams.created, 0);
    assert.equal(seedResult.teams.skipped, 6);
    assert.equal(seedResult.players.created, 0);
    assert.equal(seedResult.players.skipped, 12);
    assert.equal(seedResult.matches.created, 0);
    assert.equal(seedResult.matches.skipped, 5);
  });
});
