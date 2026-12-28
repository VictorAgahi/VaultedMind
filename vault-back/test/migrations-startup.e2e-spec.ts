import { DataSource, DataSourceOptions, QueryRunner } from 'typeorm';
import databaseConfig from '../src/config/database.config.js';
import {
  createDataSource,
  MigrationFailedError,
} from '../src/database/create-data-source.js';

class SlowInsert1900000000000 {
  name = 'SlowInsert1900000000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('SELECT pg_sleep(0.5)');
    await queryRunner.query('INSERT INTO "startup_probe" DEFAULT VALUES');
  }

  async down(): Promise<void> {}
}

class Failing1900000000001 {
  name = 'Failing1900000000001';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE "startup_probe" ADD "half_done" int');
    await queryRunner.query('SELECT "missing" FROM "startup_probe"');
  }

  async down(): Promise<void> {}
}

describe('Migrations at startup (e2e)', () => {
  let admin: DataSource;

  const options = (
    migrations: DataSourceOptions['migrations'],
  ): DataSourceOptions => ({
    ...databaseConfig(),
    entities: [],
    migrations,
    migrationsRun: true,
    migrationsTableName: 'startup_probe_migrations',
  });

  beforeAll(async (): Promise<void> => {
    admin = await createDataSource({ ...options([]), migrationsRun: false });
  });

  beforeEach(async (): Promise<void> => {
    await admin.query(
      'DROP TABLE IF EXISTS "startup_probe", "startup_probe_migrations"',
    );
    await admin.query('CREATE TABLE "startup_probe" ("id" serial)');
  });

  afterAll(async (): Promise<void> => {
    await admin.query(
      'DROP TABLE IF EXISTS "startup_probe", "startup_probe_migrations"',
    );
    await admin.destroy();
  });

  it('should run a migration once when two releases start together', async (): Promise<void> => {
    // Act
    const started = await Promise.all([
      createDataSource(options([SlowInsert1900000000000])),
      createDataSource(options([SlowInsert1900000000000])),
    ]);
    await Promise.all(started.map((dataSource) => dataSource.destroy()));

    // Assert
    expect(await admin.query('SELECT "id" FROM "startup_probe"')).toHaveLength(
      1,
    );
  });

  it('should reject, keep the schema and release the lock when a migration fails', async (): Promise<void> => {
    // Act & Assert
    await expect(
      createDataSource(options([Failing1900000000001])),
    ).rejects.toBeInstanceOf(MigrationFailedError);

    const columns: { column_name: string }[] = await admin.query(
      `SELECT "column_name" FROM information_schema.columns WHERE "table_name" = 'startup_probe'`,
    );
    expect(columns.map((column) => column.column_name)).toEqual(['id']);

    const next = await createDataSource(options([SlowInsert1900000000000]));
    await next.destroy();
  });
});
