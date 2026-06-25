import type { MatchStage } from '../../domain/match-stage.js';
import type { MatchStatus } from '../../domain/match-status.js';

export type MatchOutputDTO = {
  id: string;
  homeTeamId: string;
  awayTeamId: string;
  stage: MatchStage;
  matchday: number;
  matchDate: string;
  status: MatchStatus;
  homeScore?: number;
  awayScore?: number;
  createdAt: string;
  updatedAt: string;
};
