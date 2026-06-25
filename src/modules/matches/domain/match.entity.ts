import { randomUUID } from 'node:crypto';
import type { MatchStage } from './match-stage.js';
import type { MatchStatus } from './match-status.js';

export type MatchProps = {
  id: string;
  homeTeamId: string;
  awayTeamId: string;
  stage: MatchStage;
  matchday: number;
  matchDate: Date;
  status: MatchStatus;
  homeScore?: number;
  awayScore?: number;
  createdAt: Date;
  updatedAt: Date;
};

export type CreateMatchProps = {
  homeTeamId: string;
  awayTeamId: string;
  stage: MatchStage;
  matchday: number;
  matchDate: string | Date;
};

export type RegisterMatchResultProps = {
  homeScore: number;
  awayScore: number;
};

export type MatchJSON = {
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

/**
 * Entidade de domínio Match.
 *
 * Ela representa uma partida oficial da competição e concentra comportamentos
 * ligados ao ciclo da partida, como criação do jogo e registro de resultado.
 * A entidade não conhece Express, banco de dados, controllers ou validações HTTP.
 */
export class Match {
  private constructor(private readonly props: MatchProps) {}

  public static create(input: CreateMatchProps): Match {
    const now = new Date();

    return new Match({
      id: randomUUID(),
      homeTeamId: input.homeTeamId,
      awayTeamId: input.awayTeamId,
      stage: input.stage,
      matchday: input.matchday,
      matchDate: input.matchDate instanceof Date ? input.matchDate : new Date(input.matchDate),
      status: 'SCHEDULED',
      createdAt: now,
      updatedAt: now
    });
  }

  public static restore(props: MatchProps): Match {
    return new Match(props);
  }

  public get id(): string {
    return this.props.id;
  }

  public get homeTeamId(): string {
    return this.props.homeTeamId;
  }

  public get awayTeamId(): string {
    return this.props.awayTeamId;
  }

  public get status(): MatchStatus {
    return this.props.status;
  }

  /**
   * Registra o placar final da partida.
   *
   * Ao registrar o resultado, o status muda para FINISHED. Essa regra é
   * importante porque o módulo de classificação usará apenas partidas
   * finalizadas para calcular pontos, vitórias, saldo de gols e gols pró.
   */
  public registerResult(input: RegisterMatchResultProps): void {
    this.props.homeScore = input.homeScore;
    this.props.awayScore = input.awayScore;
    this.props.status = 'FINISHED';
    this.props.updatedAt = new Date();
  }

  public toJSON(): MatchJSON {
    const output: MatchJSON = {
      id: this.props.id,
      homeTeamId: this.props.homeTeamId,
      awayTeamId: this.props.awayTeamId,
      stage: this.props.stage,
      matchday: this.props.matchday,
      matchDate: this.props.matchDate.toISOString(),
      status: this.props.status,
      createdAt: this.props.createdAt.toISOString(),
      updatedAt: this.props.updatedAt.toISOString()
    };

    if (this.props.homeScore !== undefined) {
      output.homeScore = this.props.homeScore;
    }

    if (this.props.awayScore !== undefined) {
      output.awayScore = this.props.awayScore;
    }

    return output;
  }
}
