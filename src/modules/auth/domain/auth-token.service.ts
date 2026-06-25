import type { AuthTokenPayload } from './auth-token-payload.js';

/**
 * Contrato do serviço de token.
 *
 * A camada de aplicação depende desta interface, não da implementação concreta.
 * Isso mantém a regra de negócio desacoplada da tecnologia usada para assinar
 * ou validar tokens.
 */
export interface AuthTokenService {
  sign(payload: Omit<AuthTokenPayload, 'iat' | 'exp'>): string;
  verify(token: string): AuthTokenPayload;
}
