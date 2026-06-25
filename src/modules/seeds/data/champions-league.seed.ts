import type { MatchStage } from "../../matches/domain/match-stage.js";
import type { PlayerPosition } from "../../players/domain/player-position.js";

export type SeedTeamData = {
  key: string;
  name: string;
  slug: string;
  country: string;
  coach: string;
  stadium: string;
  foundedYear: number;
};

export type SeedPlayerData = {
  teamKey: string;
  name: string;
  position: PlayerPosition;
  shirtNumber: number;
  nationality: string;
  birthDate: string;
};

export type SeedMatchData = {
  key: string;
  homeTeamKey: string;
  awayTeamKey: string;
  stage: MatchStage;
  matchday: number;
  matchDate: string;
  result?: {
    homeScore: number;
    awayScore: number;
  };
};

/**
 * Dataset de demonstração da Champions League.
 *
 * Estes dados foram criados para desenvolvimento e apresentação de portfólio.
 * A ideia é popular a API com equipes, jogadores e partidas realistas sem
 * depender de uma API externa, credenciais, internet ou banco de dados.
 */
export const championsLeagueSeedTeams = [
  {
    key: "real-madrid",
    name: "Real Madrid",
    slug: "real-madrid",
    country: "Spain",
    coach: "Technical Staff Real Madrid",
    stadium: "Santiago Bernabéu",
    foundedYear: 1902,
  },
  {
    key: "manchester-city",
    name: "Manchester City",
    slug: "manchester-city",
    country: "England",
    coach: "Technical Staff Manchester City",
    stadium: "Etihad Stadium",
    foundedYear: 1880,
  },
  {
    key: "bayern-munich",
    name: "Bayern Munich",
    slug: "bayern-munich",
    country: "Germany",
    coach: "Technical Staff Bayern Munich",
    stadium: "Allianz Arena",
    foundedYear: 1900,
  },
  {
    key: "paris-saint-germain",
    name: "Paris Saint-Germain",
    slug: "paris-saint-germain",
    country: "France",
    coach: "Technical Staff Paris Saint-Germain",
    stadium: "Parc des Princes",
    foundedYear: 1970,
  },
  {
    key: "inter-milan",
    name: "Inter Milan",
    slug: "inter-milan",
    country: "Italy",
    coach: "Technical Staff Inter Milan",
    stadium: "San Siro",
    foundedYear: 1908,
  },
  {
    key: "arsenal",
    name: "Arsenal",
    slug: "arsenal",
    country: "England",
    coach: "Technical Staff Arsenal",
    stadium: "Emirates Stadium",
    foundedYear: 1886,
  },
] satisfies SeedTeamData[];

/**
 * Lista enxuta de atletas para demonstrar relacionamento Team -> Players.
 *
 * Mantido poucos jogadores por equipe para facilitar leitura em responses,
 * testes manuais e prints para documentação do GitHub.
 */
export const championsLeagueSeedPlayers = [
  {
    teamKey: "real-madrid",
    name: "Vinicius Junior",
    position: "FORWARD",
    shirtNumber: 7,
    nationality: "Brazil",
    birthDate: "2000-07-12",
  },
  {
    teamKey: "real-madrid",
    name: "Jude Bellingham",
    position: "MIDFIELDER",
    shirtNumber: 5,
    nationality: "England",
    birthDate: "2003-06-29",
  },
  {
    teamKey: "manchester-city",
    name: "Erling Haaland",
    position: "FORWARD",
    shirtNumber: 9,
    nationality: "Norway",
    birthDate: "2000-07-21",
  },
  {
    teamKey: "manchester-city",
    name: "Phil Foden",
    position: "MIDFIELDER",
    shirtNumber: 47,
    nationality: "England",
    birthDate: "2000-05-28",
  },
  {
    teamKey: "bayern-munich",
    name: "Harry Kane",
    position: "FORWARD",
    shirtNumber: 9,
    nationality: "England",
    birthDate: "1993-07-28",
  },
  {
    teamKey: "bayern-munich",
    name: "Joshua Kimmich",
    position: "MIDFIELDER",
    shirtNumber: 6,
    nationality: "Germany",
    birthDate: "1995-02-08",
  },
  {
    teamKey: "paris-saint-germain",
    name: "Ousmane Dembélé",
    position: "FORWARD",
    shirtNumber: 10,
    nationality: "France",
    birthDate: "1997-05-15",
  },
  {
    teamKey: "paris-saint-germain",
    name: "Gianluigi Donnarumma",
    position: "GOALKEEPER",
    shirtNumber: 1,
    nationality: "Italy",
    birthDate: "1999-02-25",
  },
  {
    teamKey: "inter-milan",
    name: "Lautaro Martínez",
    position: "FORWARD",
    shirtNumber: 10,
    nationality: "Argentina",
    birthDate: "1997-08-22",
  },
  {
    teamKey: "inter-milan",
    name: "Nicolò Barella",
    position: "MIDFIELDER",
    shirtNumber: 23,
    nationality: "Italy",
    birthDate: "1997-02-07",
  },
  {
    teamKey: "arsenal",
    name: "Bukayo Saka",
    position: "FORWARD",
    shirtNumber: 7,
    nationality: "England",
    birthDate: "2001-09-05",
  },
  {
    teamKey: "arsenal",
    name: "Declan Rice",
    position: "MIDFIELDER",
    shirtNumber: 41,
    nationality: "England",
    birthDate: "1999-01-14",
  },
] satisfies SeedPlayerData[];

/**
 * Partidas de demonstração.
 *
 * Algumas já possuem resultado para alimentar o endpoint /standings. Outras
 * permanecem agendadas para mostrar que jogos SCHEDULED não entram na tabela.
 */
export const championsLeagueSeedMatches = [
  {
    key: "real-madrid-vs-manchester-city",
    homeTeamKey: "real-madrid",
    awayTeamKey: "manchester-city",
    stage: "LEAGUE_PHASE",
    matchday: 1,
    matchDate: "2026-09-16T19:00:00.000Z",
    result: {
      homeScore: 3,
      awayScore: 2,
    },
  },
  {
    key: "bayern-munich-vs-paris-saint-germain",
    homeTeamKey: "bayern-munich",
    awayTeamKey: "paris-saint-germain",
    stage: "LEAGUE_PHASE",
    matchday: 1,
    matchDate: "2026-09-16T21:00:00.000Z",
    result: {
      homeScore: 2,
      awayScore: 2,
    },
  },
  {
    key: "inter-milan-vs-arsenal",
    homeTeamKey: "inter-milan",
    awayTeamKey: "arsenal",
    stage: "LEAGUE_PHASE",
    matchday: 1,
    matchDate: "2026-09-17T19:00:00.000Z",
    result: {
      homeScore: 1,
      awayScore: 0,
    },
  },
  {
    key: "arsenal-vs-real-madrid",
    homeTeamKey: "arsenal",
    awayTeamKey: "real-madrid",
    stage: "LEAGUE_PHASE",
    matchday: 2,
    matchDate: "2026-10-01T19:00:00.000Z",
  },
  {
    key: "manchester-city-vs-bayern-munich",
    homeTeamKey: "manchester-city",
    awayTeamKey: "bayern-munich",
    stage: "LEAGUE_PHASE",
    matchday: 2,
    matchDate: "2026-10-01T21:00:00.000Z",
  },
] satisfies SeedMatchData[];
