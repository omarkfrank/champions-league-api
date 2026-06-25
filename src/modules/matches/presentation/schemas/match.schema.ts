import { z } from 'zod';
import { matchStages } from '../../domain/match-stage.js';
import { matchStatuses } from '../../domain/match-status.js';

/**
 * Schemas de validação HTTP do módulo Matches.
 *
 * Eles garantem que params, query strings e body sejam validados antes de
 * chegarem aos casos de uso. Isso reduz duplicação e mantém controllers limpos.
 */
export const matchIdParamsSchema = z.object({
  id: z.string().uuid()
});

export const listMatchesQuerySchema = z.object({
  status: z.enum(matchStatuses).optional()
}).strict();

export const createMatchBodySchema = z.object({
  homeTeamId: z.string().uuid(),
  awayTeamId: z.string().uuid(),
  stage: z.enum(matchStages),
  matchday: z.number().int().min(1).max(20),
  matchDate: z.string().datetime({ offset: true })
}).strict();

export const registerMatchResultBodySchema = z.object({
  homeScore: z.number().int().min(0).max(30),
  awayScore: z.number().int().min(0).max(30)
}).strict();
