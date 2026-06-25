/**
 * Formato padronizado de resposta de sucesso da API.
 *
 * Esse padrão facilita o consumo por front-end, mobile, dashboards e testes,
 * porque todas as respostas importantes seguem a mesma estrutura.
 */
export type ApiSuccessResponse<TData> = {
  success: true;
  data: TData;
  meta?: Record<string, unknown>;
};

/**
 * Formato padronizado de resposta de erro da API.
 */
export type ApiErrorResponse = {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
};

export function successResponse<TData>(
  data: TData,
  meta?: Record<string, unknown>
): ApiSuccessResponse<TData> {
  return meta ? { success: true, data, meta } : { success: true, data };
}

export function errorResponse(
  code: string,
  message: string,
  details?: unknown
): ApiErrorResponse {
  return {
    success: false,
    error: details ? { code, message, details } : { code, message }
  };
}
