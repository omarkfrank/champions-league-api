import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import request from 'supertest';
import { app } from '../src/app/app.js';

describe('Health Check', () => {
  it('should return API health status', async () => {
    const response = await request(app).get('/api/v1/health').expect(200);

    assert.equal(response.body.success, true);
    assert.equal(response.body.data.status, 'ok');
    assert.equal(response.body.data.service, 'champions-league-api');
  });
});
