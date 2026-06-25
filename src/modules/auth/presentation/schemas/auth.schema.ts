import { z } from 'zod';

/**
 * Schema de validação para login administrativo.
 *
 * A validação fica na camada de apresentação porque ela verifica o contrato HTTP
 * recebido pelo cliente antes de acionar o caso de uso.
 */
export const loginBodySchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});
