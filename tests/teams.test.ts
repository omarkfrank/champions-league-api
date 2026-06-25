import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import request from 'supertest';
import { app } from '../src/app/app.js';
import { getAdminAuthorizationHeader } from './helpers/authenticated-request.js';

describe('Teams Module', () => {
  it('should create, list, update and delete a team', async () => {
    const uniqueSuffix = `${Date.now()}-${Math.random().toString(16).slice(2)}`;

    const createResponse = await request(app)
      .post('/api/v1/teams')
      .set('Authorization', await getAdminAuthorizationHeader())
      .send({
        name: `Real Madrid ${uniqueSuffix}`,
        country: 'Spain',
        coach: 'Xabi Alonso',
        stadium: 'Santiago Bernabéu',
        foundedYear: 1902
      })
      .expect(201);

    assert.equal(createResponse.body.success, true);
    assert.equal(createResponse.body.data.country, 'Spain');
    assert.equal(createResponse.body.data.slug, `real-madrid-${uniqueSuffix}`);

    const teamId = createResponse.body.data.id as string;

    const findResponse = await request(app).get(`/api/v1/teams/${teamId}`).expect(200);

    assert.equal(findResponse.body.data.id, teamId);

    const listResponse = await request(app).get('/api/v1/teams').expect(200);

    assert.equal(listResponse.body.success, true);
    assert.ok(listResponse.body.meta.total >= 1);

    const updateResponse = await request(app)
      .put(`/api/v1/teams/${teamId}`)
      .set('Authorization', await getAdminAuthorizationHeader())
      .send({
        coach: 'Updated Coach'
      })
      .expect(200);

    assert.equal(updateResponse.body.data.coach, 'Updated Coach');

    await request(app).delete(`/api/v1/teams/${teamId}`)
      .set('Authorization', await getAdminAuthorizationHeader()).expect(204);

    const notFoundResponse = await request(app).get(`/api/v1/teams/${teamId}`).expect(404);

    assert.equal(notFoundResponse.body.success, false);
    assert.equal(notFoundResponse.body.error.code, 'TEAM_NOT_FOUND');
  });

  it('should not create teams with duplicated slug', async () => {
    const uniqueSlug = `duplicate-test-${Date.now()}-${Math.random().toString(16).slice(2)}`;

    await request(app)
      .post('/api/v1/teams')
      .set('Authorization', await getAdminAuthorizationHeader())
      .send({
        name: 'Manchester City',
        slug: uniqueSlug,
        country: 'England',
        coach: 'Pep Guardiola',
        stadium: 'Etihad Stadium'
      })
      .expect(201);

    const duplicatedResponse = await request(app)
      .post('/api/v1/teams')
      .set('Authorization', await getAdminAuthorizationHeader())
      .send({
        name: 'Manchester City Alternative',
        slug: uniqueSlug,
        country: 'England',
        coach: 'Pep Guardiola',
        stadium: 'Etihad Stadium'
      })
      .expect(409);

    assert.equal(duplicatedResponse.body.success, false);
    assert.equal(duplicatedResponse.body.error.code, 'TEAM_ALREADY_EXISTS');
  });

  it('should validate invalid team payload', async () => {
    const response = await request(app)
      .post('/api/v1/teams')
      .set('Authorization', await getAdminAuthorizationHeader())
      .send({
        name: 'A',
        country: 'S',
        coach: '',
        stadium: ''
      })
      .expect(400);

    assert.equal(response.body.success, false);
    assert.equal(response.body.error.code, 'VALIDATION_ERROR');
  });
});
