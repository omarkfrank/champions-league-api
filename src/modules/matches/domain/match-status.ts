/**
 * Status possíveis para uma partida.
 *
 * Usar um conjunto fechado de valores evita strings soltas espalhadas pelo
 * sistema e facilita validação, filtros, testes e futuras integrações.
 */
export const matchStatuses = ['SCHEDULED', 'LIVE', 'FINISHED', 'CANCELED'] as const;

export type MatchStatus = (typeof matchStatuses)[number];
