import pino from 'pino';
import { env } from '../../config/env.js';

/**
 * Logger estruturado da aplicação.
 *
 * Em portfólio profissional, logs estruturados demonstram maturidade porque
 * facilitam diagnóstico em produção, monitoramento e integração com ferramentas
 * como Datadog, Grafana Loki, Elastic ou CloudWatch.
 */
export const logger = pino({
  level: env.isProduction ? 'info' : 'debug',
  base: {
    service: 'champions-league-api',
    environment: env.nodeEnv
  },
  timestamp: pino.stdTimeFunctions.isoTime
});
