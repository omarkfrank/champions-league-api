import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import request from 'supertest';
import { app } from '../src/app/app.js';
import { env } from '../src/config/env.js';
import { getAdminAuthorizationHeader } from './helpers/authenticated-request.js';

describe('Auth Module', () => {
  it('should authenticate admin credentials and return a bearer token', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: env.adminEmail,
        password: env.adminPassword
      })
      .expect(200);

    assert.equal(response.body.success, true);
    assert.equal(response.body.data.tokenType, 'Bearer');
    assert.equal(response.body.data.expiresIn, env.jwtExpiresInSeconds);
    assert.equal(response.body.data.user.email, env.adminEmail);
    assert.equal(response.body.data.user.role, 'ADMIN');
    assert.ok(typeof response.body.data.accessToken === 'string');
    assert.ok(response.body.data.accessToken.split('.').length === 3);
  });

  it('should reject invalid admin credentials', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: env.adminEmail,
        password: 'wrong-password'
      })
      .expect(401);

    assert.equal(response.body.success, false);
    assert.equal(response.body.error.code, 'AUTH_INVALID_CREDENTIALS');
  });

  it('should reject protected routes without bearer token', async () => {
    const response = await request(app)
      .post('/api/v1/teams')
      .send({
        name: 'Unauthorized Team',
        country: 'Spain',
        coach: 'Unauthorized Coach',
        stadium: 'Unauthorized Stadium'
      })
      .expect(401);

    assert.equal(response.body.success, false);
    assert.equal(response.body.error.code, 'AUTH_MISSING_TOKEN');
  });

  it('should allow protected routes with a valid bearer token', async () => {
    const uniqueSuffix = `${Date.now()}-${Math.random().toString(16).slice(2)}`;

    const response = await request(app)
      .post('/api/v1/teams')
      .set('Authorization', await getAdminAuthorizationHeader())
      .send({
        name: `Authorized Team ${uniqueSuffix}`,
        country: 'Spain',
        coach: 'Authorized Coach',
        stadium: 'Authorized Stadium'
      })
      .expect(201);

    assert.equal(response.body.success, true);
    assert.equal(response.body.data.country, 'Spain');
  });
});
