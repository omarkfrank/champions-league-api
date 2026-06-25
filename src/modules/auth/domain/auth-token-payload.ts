/**
 * Payload interno do token de autenticação.
 *
 * O token carrega apenas informações mínimas para identificar o usuário e sua
 * função. Dados sensíveis, como senha, nunca devem entrar no payload do JWT.
 */
export type AuthTokenPayload = {
  sub: string;
  email: string;
  role: 'ADMIN';
  iat: number;
  exp: number;
};
