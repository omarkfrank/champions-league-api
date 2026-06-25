import { z } from 'zod';

/**
 * Schemas de validação do módulo Teams.
 *
 * Zod valida dados que chegam pela camada HTTP antes de eles entrarem nos casos
 * de uso. Isso reduz bugs, melhora mensagens de erro e protege regras internas.
 */
export const teamIdParamsSchema = z.object({
  id: z.string().uuid()
});

export const createTeamBodySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(90).optional(),
  country: z.string().trim().min(2).max(60),
  coach: z.string().trim().min(2).max(80),
  stadium: z.string().trim().min(2).max(100),
  foundedYear: z.number().int().min(1850).max(2100).optional()
}).strict();

export const updateTeamBodySchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  slug: z.string().trim().min(2).max(90).optional(),
  country: z.string().trim().min(2).max(60).optional(),
  coach: z.string().trim().min(2).max(80).optional(),
  stadium: z.string().trim().min(2).max(100).optional(),
  foundedYear: z.number().int().min(1850).max(2100).optional(),
  isActive: z.boolean().optional()
}).strict().refine((data) => Object.keys(data).length > 0, {
  message: 'At least one field must be provided.'
});
