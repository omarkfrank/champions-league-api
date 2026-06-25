/**
 * DTO de saída da classificação.
 *
 * A posição é calculada no caso de uso após a ordenação por critérios de
 * desempate. O front-end recebe uma estrutura pronta para renderizar tabela,
 * cards ou dashboards.
 */
export type StandingOutputDTO = {
  position: number;
  teamId: string;
  teamName: string;
  teamSlug: string;
  country: string;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
};
