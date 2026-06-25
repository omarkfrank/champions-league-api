/**
 * Lista oficial de posições aceitas para jogadores no domínio.
 *
 * Usar um array constante permite reutilizar os mesmos valores tanto no TypeScript
 * quanto nos schemas de validação HTTP com Zod, evitando divergência de regras.
 */
export const playerPositions = ['GOALKEEPER', 'DEFENDER', 'MIDFIELDER', 'FORWARD'] as const;

export type PlayerPosition = (typeof playerPositions)[number];
