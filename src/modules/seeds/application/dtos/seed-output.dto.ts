export type SeedOutputDTO = {
  message: string;
  teams: {
    created: number;
    skipped: number;
    total: number;
  };
  players: {
    created: number;
    skipped: number;
    total: number;
  };
  matches: {
    created: number;
    updatedWithResult: number;
    skipped: number;
    total: number;
  };
  availableEndpoints: string[];
};
