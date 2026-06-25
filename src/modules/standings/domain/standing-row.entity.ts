export type StandingRowProps = {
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

export type StandingRowJSON = StandingRowProps;

/**
 * Entidade de domínio StandingRow.
 *
 * Representa a linha de classificação de uma equipe. Ela concentra as regras
 * estatísticas do futebol: jogos, vitórias, empates, derrotas, gols e pontos.
 *
 * A classificação é calculada a partir de partidas finalizadas, por isso esta
 * entidade não depende de banco de dados, Express ou camada HTTP.
 */
export class StandingRow {
  private constructor(private readonly props: StandingRowProps) {}

  public static createEmpty(input: {
    teamId: string;
    teamName: string;
    teamSlug: string;
    country: string;
  }): StandingRow {
    return new StandingRow({
      teamId: input.teamId,
      teamName: input.teamName,
      teamSlug: input.teamSlug,
      country: input.country,
      played: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      goalDifference: 0,
      points: 0
    });
  }

  public get teamName(): string {
    return this.props.teamName;
  }

  public get goalsFor(): number {
    return this.props.goalsFor;
  }

  public get goalDifference(): number {
    return this.props.goalDifference;
  }

  public get points(): number {
    return this.props.points;
  }

  /**
   * Registra o desempenho de uma equipe em uma partida finalizada.
   *
   * A regra oficial simplificada usada no projeto é:
   * - vitória: 3 pontos;
   * - empate: 1 ponto;
   * - derrota: 0 pontos.
   */
  public registerMatch(goalsFor: number, goalsAgainst: number): void {
    this.props.played += 1;
    this.props.goalsFor += goalsFor;
    this.props.goalsAgainst += goalsAgainst;
    this.props.goalDifference = this.props.goalsFor - this.props.goalsAgainst;

    if (goalsFor > goalsAgainst) {
      this.props.wins += 1;
      this.props.points += 3;
      return;
    }

    if (goalsFor === goalsAgainst) {
      this.props.draws += 1;
      this.props.points += 1;
      return;
    }

    this.props.losses += 1;
  }

  public toJSON(): StandingRowJSON {
    return { ...this.props };
  }
}
