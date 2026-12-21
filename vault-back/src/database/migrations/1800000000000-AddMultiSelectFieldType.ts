import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddMultiSelectFieldType1800000000000 implements MigrationInterface {
  name = 'AddMultiSelectFieldType1800000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TYPE "public"."custom_fields_field_type_enum" ADD VALUE IF NOT EXISTS 'MULTI_SELECT'`,
    );
    // Accounts that exist now are offered the conversion once; new accounts never need it
    await queryRunner.query(
      `ALTER TABLE "users" ADD "multi_select_prompt_done" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "multi_select_prompt_done" SET DEFAULT true`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" DROP COLUMN "multi_select_prompt_done"`,
    );
    // Postgres cannot drop an enum value: MULTI_SELECT fields go back to plain text
    await queryRunner.query(
      `UPDATE "custom_fields" SET "field_type" = 'STRING' WHERE "field_type"::text = 'MULTI_SELECT'`,
    );
  }
}
