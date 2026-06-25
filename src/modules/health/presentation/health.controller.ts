import type { Request, Response } from 'express';
import { successResponse } from '../../../shared/http/api-response.js';
import { env } from '../../../config/env.js';

/**
 * Controller da rota de saúde da API.
 *
 * Health checks são úteis para deploy, monitoramento, Docker, CI/CD e serviços
 * de cloud que precisam confirmar se a aplicação está respondendo corretamente.
 */
export class HealthController {
  public check(_request: Request, response: Response) {
    return response.status(200).json(
      successResponse({
        status: 'ok',
        service: 'champions-league-api',
        environment: env.nodeEnv,
        uptimeInSeconds: Number(process.uptime().toFixed(2)),
        timestamp: new Date().toISOString()
      })
    );
  }
}
