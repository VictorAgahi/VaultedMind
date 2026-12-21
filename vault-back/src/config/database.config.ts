import { registerAs } from '@nestjs/config';

export default registerAs('database', () => ({
  type: 'postgres' as const,
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'vault_secure_password',
  database: process.env.DB_NAME || 'vaulted_mind_db',
  schema: process.env.DB_SCHEMA || 'public',
  synchronize: false,
  // Pending migrations run at startup, before the app accepts requests: a release that needs a new column can no longer
  // run against an outdated schema (2026-12-21: login 200 then /auth/me 401). If a migration fails, the container does
  // not start and the Kamal deploy is rolled back while the previous release keeps serving.
  // Set DB_MIGRATIONS_RUN=false to disable (tests, troubleshooting).
  // Migration files are only loaded when they run: loading them slows every start (e2e tests boot the app many times).
  ...(process.env.DB_MIGRATIONS_RUN !== 'false'
    ? { migrations: ['dist/database/migrations/*.js'], migrationsRun: true }
    : {}),
  logging: process.env.NODE_ENV === 'development',
}));
