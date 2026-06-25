/**
 * Entidade simples que representa o usuário administrativo da API.
 *
 * Neste projeto de portfólio existe apenas um usuário admin, carregado por
 * variáveis de ambiente. Em uma evolução com banco de dados, esta entidade
 * poderia ser persistida em tabela própria e associada a permissões detalhadas.
 */
export class AdminUser {
  public readonly id: string;
  public readonly email: string;
  public readonly role: 'ADMIN';

  private constructor(email: string) {
    this.id = 'admin';
    this.email = email;
    this.role = 'ADMIN';
  }

  public static create(email: string): AdminUser {
    return new AdminUser(email);
  }

  public toJSON() {
    return {
      id: this.id,
      email: this.email,
      role: this.role
    };
  }
}
