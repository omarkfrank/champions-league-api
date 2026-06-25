import type { PlayerPosition } from '../../domain/player-position.js';

export type UpdatePlayerInputDTO = {
  teamId?: string | undefined;
  name?: string | undefined;
  position?: PlayerPosition | undefined;
  shirtNumber?: number | undefined;
  nationality?: string | undefined;
  birthDate?: string | undefined;
  isActive?: boolean | undefined;
};
