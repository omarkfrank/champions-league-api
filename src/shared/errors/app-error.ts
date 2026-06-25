/**
 * Erro de aplicação usado para falhas conhecidas e controladas.
 *
 * Exemplos:
 * - equipe não encontrada;
 * - payload inválido;
 * - regra de negócio violada;
 * - recurso duplicado.
 *
 * A vantagem de usar uma classe própria é permitir que o middleware global
 * diferencie erros esperados de erros inesperados do sistema.
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(message: string, statusCode = 400, code = 'APP_ERROR', details?: unknown) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}
