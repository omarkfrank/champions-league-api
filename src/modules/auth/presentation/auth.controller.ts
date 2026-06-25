import type { Request, Response } from 'express';
import { successResponse } from '../../../shared/http/api-response.js';
import type { LoginAdminUseCase } from '../application/use-cases/login-admin.use-case.js';
import { loginBodySchema } from './schemas/auth.schema.js';

/**
 * Controller HTTP do módulo Auth.
 *
 * Responsabilidade única:
 * - validar o corpo da requisição de login;
 * - chamar o caso de uso de autenticação;
 * - devolver o token em resposta padronizada.
 */
export class AuthController {
  constructor(private readonly loginAdminUseCase: LoginAdminUseCase) {}

  public async login(request: Request, response: Response) {
    const input = loginBodySchema.parse(request.body);
    const loginResult = await this.loginAdminUseCase.execute(input);

    return response.status(200).json(successResponse(loginResult));
  }
}
