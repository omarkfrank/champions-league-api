/**
 * Value Object responsável por normalizar o slug de uma equipe.
 *
 * Slugs são usados em URLs, filtros e integrações externas. Centralizar esta
 * regra evita que cada controller ou use case crie sua própria versão de slug.
 */
export class TeamSlug {
  private constructor(private readonly value: string) {}

  public static create(input: string): TeamSlug {
    const normalizedSlug = input
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');

    if (!normalizedSlug) {
      throw new Error('Team slug cannot be empty.');
    }

    return new TeamSlug(normalizedSlug);
  }

  public toString(): string {
    return this.value;
  }
}
