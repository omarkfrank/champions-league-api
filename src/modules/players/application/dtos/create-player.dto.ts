import type { PlayerPosition } from '../../domain/player-position.js';

export type CreatePlayerInputDTO = {
  teamId: string;
  name: string;
  position: PlayerPosition;
  shirtNumber: number;
  nationality: string;
  birthDate?: string | undefined;
};
