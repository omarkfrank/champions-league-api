import { randomUUID } from 'node:crypto';
import type { PlayerPosition } from './player-position.js';

export type PlayerProps = {
  id: string;
  teamId: string;
  name: string;
  position: PlayerPosition;
  shirtNumber: number;
  nationality: string;
  birthDate?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type CreatePlayerProps = {
  teamId: string;
  name: string;
  position: PlayerPosition;
  shirtNumber: number;
  nationality: string;
  birthDate?: string | undefined;
};

export type UpdatePlayerProps = {
  teamId?: string | undefined;
  name?: string | undefined;
  position?: PlayerPosition | undefined;
  shirtNumber?: number | undefined;
  nationality?: string | undefined;
  birthDate?: string | undefined;
  isActive?: boolean | undefined;
};

export type PlayerJSON = {
  id: string;
  teamId: string;
  name: string;
  position: PlayerPosition;
  shirtNumber: number;
  nationality: string;
  birthDate?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

/**
 * Entidade de domínio Player.
 *
 * A entidade representa um jogador inscrito por uma equipe na competição. Ela
 * não conhece Express, banco de dados ou validação HTTP. Seu foco é manter o
 * estado consistente e expor comportamentos próprios do domínio.
 */
export class Player {
  private constructor(private readonly props: PlayerProps) {}

  public static create(input: CreatePlayerProps): Player {
    const now = new Date();

    const props: PlayerProps = {
      id: randomUUID(),
      teamId: input.teamId,
      name: input.name,
      position: input.position,
      shirtNumber: input.shirtNumber,
      nationality: input.nationality,
      isActive: true,
      createdAt: now,
      updatedAt: now
    };

    if (input.birthDate !== undefined) {
      props.birthDate = input.birthDate;
    }

    return new Player(props);
  }

  public static restore(props: PlayerProps): Player {
    return new Player(props);
  }

  public get id(): string {
    return this.props.id;
  }

  public get teamId(): string {
    return this.props.teamId;
  }

  public get shirtNumber(): number {
    return this.props.shirtNumber;
  }

  public update(input: UpdatePlayerProps): void {
    if (input.teamId !== undefined) {
      this.props.teamId = input.teamId;
    }

    if (input.name !== undefined) {
      this.props.name = input.name;
    }

    if (input.position !== undefined) {
      this.props.position = input.position;
    }

    if (input.shirtNumber !== undefined) {
      this.props.shirtNumber = input.shirtNumber;
    }

    if (input.nationality !== undefined) {
      this.props.nationality = input.nationality;
    }

    if (input.birthDate !== undefined) {
      this.props.birthDate = input.birthDate;
    }

    if (input.isActive !== undefined) {
      this.props.isActive = input.isActive;
    }

    this.props.updatedAt = new Date();
  }

  public toJSON(): PlayerJSON {
    const output: PlayerJSON = {
      id: this.props.id,
      teamId: this.props.teamId,
      name: this.props.name,
      position: this.props.position,
      shirtNumber: this.props.shirtNumber,
      nationality: this.props.nationality,
      isActive: this.props.isActive,
      createdAt: this.props.createdAt.toISOString(),
      updatedAt: this.props.updatedAt.toISOString()
    };

    if (this.props.birthDate !== undefined) {
      output.birthDate = this.props.birthDate;
    }

    return output;
  }
}
