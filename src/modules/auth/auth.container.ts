import { LoginAdminUseCase } from './application/use-cases/login-admin.use-case.js';
import { HmacJwtService } from './infrastructure/services/hmac-jwt.service.js';
import { AuthController } from './presentation/auth.controller.js';

/**
 * Container manual do módulo Auth.
 *
 * Ele centraliza a criação das dependências do módulo sem exigir biblioteca de
 * injeção de dependência. Esse padrão é simples, explícito e fácil de manter.
 */
const authTokenService = new HmacJwtService();
const loginAdminUseCase = new LoginAdminUseCase(authTokenService);
const authController = new AuthController(loginAdminUseCase);

export { authController, authTokenService };
