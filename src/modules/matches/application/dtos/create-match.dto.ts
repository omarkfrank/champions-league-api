import type { MatchStage } from '../../domain/match-stage.js';

export type CreateMatchInputDTO = {
  homeTeamId: string;
  awayTeamId: string;
  stage: MatchStage;
  matchday: number;
  matchDate: string;
};
