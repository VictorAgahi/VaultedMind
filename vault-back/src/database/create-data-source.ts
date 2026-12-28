import { DataSource, DataSourceOptions } from 'typeorm';

// Cle du verrou consultatif Postgres : une valeur fixe, propre aux migrations de cette base.
const MIGRATIONS_LOCK_KEY = 1220260001;

export class MigrationFailedError extends Error {
  constructor(cause: Error) {
    super(`Migration en echec, demarrage refuse : ${cause.message}`, { cause });
    this.name = 'MigrationFailedError';
  }
}

/**
 * Joue les migrations en attente sous un verrou : un second demarrage simultane attend le premier, puis relit la table
 * `migrations` et ne rejoue rien. Le verrou tient a une connexion : si le processus meurt, Postgres le libere.
 */
async function runPendingMigrations(dataSource: DataSource): Promise<void> {
  const lockRunner = dataSource.createQueryRunner();
  try {
    await lockRunner.query('SELECT pg_advisory_lock($1)', [
      MIGRATIONS_LOCK_KEY,
    ]);
    await dataSource.runMigrations();
    await lockRunner.query('SELECT pg_advisory_unlock($1)', [
      MIGRATIONS_LOCK_KEY,
    ]);
  } finally {
    await lockRunner.release();
  }
}

/** Remplace le `migrationsRun` de TypeORM, qui joue les migrations sans verrou. */
export async function createDataSource(
  options: DataSourceOptions,
): Promise<DataSource> {
  const dataSource = new DataSource({ ...options, migrationsRun: false });
  await dataSource.initialize();
  if (!options.migrationsRun) return dataSource;

  try {
    await runPendingMigrations(dataSource);
    return dataSource;
  } catch (error) {
    // Ferme aussi la connexion qui tient le verrou.
    await dataSource.destroy();
    throw new MigrationFailedError(error as Error);
  }
}

/**
 * Une base pas encore joignable se retente (redemarrage de la VM) ; une migration en echec non : le processus sort en
 * erreur tout de suite, sans la rejouer dix fois sur la base que l'ancienne version utilise encore.
 */
export function shouldRetryConnection(error: Error): boolean {
  return !(error instanceof MigrationFailedError);
}
