import { createHash, timingSafeEqual } from 'node:crypto';
import { env } from '../../../../config/env.js';
import { AppError } from '../../../../shared/errors/app-error.js';
import { AdminUser } from '../../domain/admin-user.entity.js';
import type { AuthTokenService } from '../../domain/auth-token.service.js';
import type { LoginInputDTO } from '../dtos/login.dto.js';
import type { LoginOutputDTO } from '../dtos/login-output.dto.js';

/**
 * Caso de uso responsável pelo login administrativo.
 *
 * Regras aplicadas:
 * - valida email e senha contra variáveis de ambiente;
 * - usa comparação em tempo constante para reduzir risco de timing attack;
 * - gera token de acesso sem expor informações sensíveis.
 */
export class LoginAdminUseCase {
  constructor(private readonly authTokenService: AuthTokenService) {}

  public async execute(input: LoginInputDTO): Promise<LoginOutputDTO> {
    const isValidEmail = this.safeCompare(input.email, env.adminEmail);
    const isValidPassword = this.safeCompare(input.password, env.adminPassword);

    if (!isValidEmail || !isValidPassword) {
      throw new AppError('Invalid admin credentials.', 401, 'AUTH_INVALID_CREDENTIALS');
    }

    const adminUser = AdminUser.create(env.adminEmail);
    const accessToken = this.authTokenService.sign({
      sub: adminUser.id,
      email: adminUser.email,
      role: adminUser.role
    });

    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn: env.jwtExpiresInSeconds,
      user: adminUser.toJSON()
    };
  }

  /**
   * Compara textos usando hash SHA-256 + timingSafeEqual.
   *
   * Isso evita revelar diferenças de tamanho ou tempo de comparação diretamente
   * entre o valor recebido e o valor esperado.
   */
  private safeCompare(value: string, expectedValue: string): boolean {
    const valueHash = createHash('sha256').update(value).digest();
    const expectedValueHash = createHash('sha256').update(expectedValue).digest();

    return timingSafeEqual(valueHash, expectedValueHash);
  }
}
