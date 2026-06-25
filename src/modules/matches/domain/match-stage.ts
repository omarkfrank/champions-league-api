/**
 * Fases principais da Champions League representadas pela API.
 *
 * Este enum de domínio deixa o modelo mais explícito e evita inconsistências
 * como "final", "Final", "FINALS" ou outros textos livres na base de dados.
 */
export const matchStages = [
  'LEAGUE_PHASE',
  'ROUND_OF_16',
  'QUARTER_FINAL',
  'SEMI_FINAL',
  'FINAL'
] as const;

export type MatchStage = (typeof matchStages)[number];
