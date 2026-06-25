import { z } from 'zod';

/**
 * Schema centralizado das variáveis de ambiente da aplicação.
 *
 * Manter a leitura do process.env neste arquivo evita espalhar configurações
 * pelo projeto e facilita manutenção, testes e futuras validações de produção.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3333),
  API_PREFIX: z.string().default('/api/v1'),
  CORS_ORIGIN: z.string().default('*'),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(60_000),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().positive().default(120),
  ADMIN_EMAIL: z.string().email().default('admin@champions.local'),
  ADMIN_PASSWORD: z.string().min(6).default('admin123'),
  JWT_SECRET: z
    .string()
    .min(32)
    .default('dev_champions_league_super_secret_key_2026'),
  JWT_EXPIRES_IN_SECONDS: z.coerce.number().int().positive().default(3600)
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error('Invalid environment variables:', parsedEnv.error.flatten().fieldErrors);
  process.exit(1);
}

/**
 * Proteção adicional para produção.
 *
 * O projeto oferece valores padrão apenas para facilitar desenvolvimento local e
 * testes automatizados. Em produção, credenciais e segredo JWT precisam ser
 * definidos explicitamente por variáveis de ambiente.
 */
if (
  parsedEnv.data.NODE_ENV === 'production' &&
  (parsedEnv.data.ADMIN_PASSWORD === 'admin123' ||
    parsedEnv.data.JWT_SECRET === 'dev_champions_league_super_secret_key_2026')
) {
  console.error('Unsafe production authentication settings. Set ADMIN_PASSWORD and JWT_SECRET.');
  process.exit(1);
}

/**
 * Objeto de configuração usado por toda a aplicação.
 *
 * Exportar um objeto pronto deixa o restante do código mais limpo e desacoplado
 * da origem real dos valores, que hoje é process.env.
 */
export const env = {
  nodeEnv: parsedEnv.data.NODE_ENV,
  port: parsedEnv.data.PORT,
  apiPrefix: parsedEnv.data.API_PREFIX,
  corsOrigin: parsedEnv.data.CORS_ORIGIN,
  rateLimitWindowMs: parsedEnv.data.RATE_LIMIT_WINDOW_MS,
  rateLimitMaxRequests: parsedEnv.data.RATE_LIMIT_MAX_REQUESTS,
  adminEmail: parsedEnv.data.ADMIN_EMAIL,
  adminPassword: parsedEnv.data.ADMIN_PASSWORD,
  jwtSecret: parsedEnv.data.JWT_SECRET,
  jwtExpiresInSeconds: parsedEnv.data.JWT_EXPIRES_IN_SECONDS,
  isProduction: parsedEnv.data.NODE_ENV === 'production',
  isDevelopment: parsedEnv.data.NODE_ENV === 'development',
  isTest: parsedEnv.data.NODE_ENV === 'test'
} as const;
