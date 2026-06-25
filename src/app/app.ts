import compression from 'compression';
import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { env } from '../config/env.js';
import { successResponse } from '../shared/http/api-response.js';
import { errorHandlerMiddleware } from './middlewares/error-handler.middleware.js';
import { notFoundMiddleware } from './middlewares/not-found.middleware.js';
import { requestLoggerMiddleware } from './middlewares/request-logger.middleware.js';
import { routes } from './routes.js';

/**
 * Instância principal do Express.
 *
 * Este arquivo concentra apenas configuração HTTP e middlewares globais.
 * Regras de negócio, entidades e persistência ficam fora daqui para preservar
 * a separação de responsabilidades da arquitetura.
 */
const app = express();

/**
 * Middlewares globais de segurança e infraestrutura.
 */
app.use(helmet());
app.use(compression());
app.use(cors({ origin: env.corsOrigin === '*' ? '*' : env.corsOrigin.split(',') }));
app.use(
  rateLimit({
    windowMs: env.rateLimitWindowMs,
    limit: env.rateLimitMaxRequests,
    standardHeaders: true,
    legacyHeaders: false
  })
);

/**
 * Middlewares de parsing e observabilidade.
 */
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(requestLoggerMiddleware);

/**
 * Rota raiz informativa.
 */
app.get('/', (_request, response) => {
  return response.status(200).json(
    successResponse({
      name: 'Champions League API',
      version: '1.0.0',
      documentation: `${env.apiPrefix}/health`,
      status: 'running'
    })
  );
});

/**
 * Todas as rotas versionadas da API.
 */
app.use(env.apiPrefix, routes);

/**
 * Middlewares finais: rota não encontrada e erro global.
 */
app.use(notFoundMiddleware);
app.use(errorHandlerMiddleware);

export { app };
