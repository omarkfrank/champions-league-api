import { randomUUID } from 'node:crypto';
import { TeamSlug } from './value-objects/team-slug.value-object.js';

export type TeamProps = {
  id: string;
  name: string;
  slug: string;
  country: string;
  coach: string;
  stadium: string;
  foundedYear?: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type CreateTeamProps = {
  name: string;
  slug?: string | undefined;
  country: string;
  coach: string;
  stadium: string;
  foundedYear?: number | undefined;
};

export type UpdateTeamProps = {
  name?: string | undefined;
  slug?: string | undefined;
  country?: string | undefined;
  coach?: string | undefined;
  stadium?: string | undefined;
  foundedYear?: number | undefined;
  isActive?: boolean | undefined;
};

export type TeamJSON = {
  id: string;
  name: string;
  slug: string;
  country: string;
  coach: string;
  stadium: string;
  foundedYear?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

/**
 * Entidade de domínio Team.
 *
 * Uma entidade representa algo importante para o negócio. Aqui ficam regras
 * diretamente ligadas ao comportamento de uma equipe, sem depender de Express,
 * banco de dados ou qualquer detalhe externo.
 */
export class Team {
  private constructor(private readonly props: TeamProps) {}

  public static create(input: CreateTeamProps): Team {
    const now = new Date();
    const props: TeamProps = {
      id: randomUUID(),
      name: input.name,
      slug: TeamSlug.create(input.slug ?? input.name).toString(),
      country: input.country,
      coach: input.coach,
      stadium: input.stadium,
      isActive: true,
      createdAt: now,
      updatedAt: now
    };

    if (input.foundedYear !== undefined) {
      props.foundedYear = input.foundedYear;
    }

    return new Team(props);
  }

  public static restore(props: TeamProps): Team {
    return new Team(props);
  }

  public get id(): string {
    return this.props.id;
  }

  public get slug(): string {
    return this.props.slug;
  }

  public get name(): string {
    return this.props.name;
  }

  public update(input: UpdateTeamProps): void {
    if (input.name !== undefined) {
      this.props.name = input.name;
    }

    if (input.slug !== undefined) {
      this.props.slug = TeamSlug.create(input.slug).toString();
    }

    if (input.country !== undefined) {
      this.props.country = input.country;
    }

    if (input.coach !== undefined) {
      this.props.coach = input.coach;
    }

    if (input.stadium !== undefined) {
      this.props.stadium = input.stadium;
    }

    if (input.foundedYear !== undefined) {
      this.props.foundedYear = input.foundedYear;
    }

    if (input.isActive !== undefined) {
      this.props.isActive = input.isActive;
    }

    this.props.updatedAt = new Date();
  }

  public toJSON(): TeamJSON {
    const output: TeamJSON = {
      id: this.props.id,
      name: this.props.name,
      slug: this.props.slug,
      country: this.props.country,
      coach: this.props.coach,
      stadium: this.props.stadium,
      isActive: this.props.isActive,
      createdAt: this.props.createdAt.toISOString(),
      updatedAt: this.props.updatedAt.toISOString()
    };

    if (this.props.foundedYear !== undefined) {
      output.foundedYear = this.props.foundedYear;
    }

    return output;
  }
}
