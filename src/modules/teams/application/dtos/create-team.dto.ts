export type CreateTeamInputDTO = {
  name: string;
  slug?: string | undefined;
  country: string;
  coach: string;
  stadium: string;
  foundedYear?: number | undefined;
};
