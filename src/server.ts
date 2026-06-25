import { createServer } from "node:http";
import { app } from "./app/app.js";
import { env } from "./config/env.js";
import { logger } from "./shared/logger/logger.js";

/**
 * Criação explícita do servidor HTTP.
 *
 * Separar app e server permite testar a aplicação sem abrir porta real,
 * usando Supertest diretamente sobre a instância do Express.
 */
const server = createServer(app);

server.listen(env.port, () => {
  logger.info(
    {
      port: env.port,
      healthcheck: `http://localhost:${env.port}${env.apiPrefix}/health`,
    },
    "API Champions League inicializada com sucesso",
  );
});

/**
 * Encerramento adequado.
 *
 * Importante para ambientes reais, Docker, deploy em cloud e CI/CD. Quando o
 * processo recebe SIGINT ou SIGTERM, ele para de aceitar novas conexões antes
 * de encerrar completamente.
 */
function gracefulShutdown(signal: NodeJS.Signals) {
  logger.info({ signal }, "Graceful shutdown started");

  server.close((error) => {
    if (error) {
      logger.error({ error }, "Error during server shutdown");
      process.exit(1);
    }

    logger.info("HTTP server closed");
    process.exit(0);
  });
}

process.on("SIGINT", gracefulShutdown);
process.on("SIGTERM", gracefulShutdown);
