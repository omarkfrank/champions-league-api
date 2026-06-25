import { z } from 'zod';
import { playerPositions } from '../../domain/player-position.js';

/**
 * Schemas de validação HTTP do módulo Players.
 *
 * Eles protegem a entrada da API antes dos dados chegarem aos casos de uso.
 * Assim, regras de negócio trabalham com dados já tipados e minimamente válidos.
 */
export const playerIdParamsSchema = z.object({
  id: z.string().uuid()
});

export const teamPlayersParamsSchema = z.object({
  teamId: z.string().uuid()
});

export const createPlayerBodySchema = z.object({
  teamId: z.string().uuid(),
  name: z.string().trim().min(2).max(100),
  position: z.enum(playerPositions),
  shirtNumber: z.number().int().min(1).max(99),
  nationality: z.string().trim().min(2).max(60),
  birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'birthDate must use YYYY-MM-DD format.').optional()
}).strict();

export const updatePlayerBodySchema = z.object({
  teamId: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(100).optional(),
  position: z.enum(playerPositions).optional(),
  shirtNumber: z.number().int().min(1).max(99).optional(),
  nationality: z.string().trim().min(2).max(60).optional(),
  birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'birthDate must use YYYY-MM-DD format.').optional(),
  isActive: z.boolean().optional()
}).strict().refine((data) => Object.keys(data).length > 0, {
  message: 'At least one field must be provided.'
});
