import type { MatchStatus } from '../../domain/match-status.js';

export type ListMatchesInputDTO = {
  status?: MatchStatus | undefined;
};
