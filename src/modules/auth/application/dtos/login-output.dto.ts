/**
 * DTO de saída do login administrativo.
 *
 * O campo tokenType segue o padrão usado em APIs HTTP com Authorization Bearer.
 */
export type LoginOutputDTO = {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  user: {
    id: string;
    email: string;
    role: 'ADMIN';
  };
};
