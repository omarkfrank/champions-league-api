import request from 'supertest';
import { env } from '../../src/config/env.js';
import { app } from '../../src/app/app.js';

let cachedAdminToken: string | undefined;

/**
 * Obtém e reutiliza um token administrativo válido para testes HTTP.
 *
 * O helper evita repetir o fluxo de login em todos os arquivos e mantém os
 * testes alinhados com a configuração real da aplicação.
 */
export async function getAdminAuthorizationHeader(): Promise<string> {
  if (!cachedAdminToken) {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: env.adminEmail,
        password: env.adminPassword
      })
      .expect(200);

    cachedAdminToken = response.body.data.accessToken as string;
  }

  return `Bearer ${cachedAdminToken}`;
}
