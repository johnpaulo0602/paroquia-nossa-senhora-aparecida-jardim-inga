import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** Missas e horários: "Frequência" (toda semana, ou só numa semana do mês, como o primeiro sábado). */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TYPE "public"."enum_celebrations_month_week" AS ENUM('every', 'first', 'second', 'third', 'fourth', 'last');
  CREATE TYPE "public"."enum__celebrations_v_version_month_week" AS ENUM('every', 'first', 'second', 'third', 'fourth', 'last');
  ALTER TABLE "celebrations" ADD COLUMN "month_week" "enum_celebrations_month_week" DEFAULT 'every';
  ALTER TABLE "_celebrations_v" ADD COLUMN "version_month_week" "enum__celebrations_v_version_month_week" DEFAULT 'every';`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "celebrations" DROP COLUMN "month_week";
  ALTER TABLE "_celebrations_v" DROP COLUMN "version_month_week";
  DROP TYPE "public"."enum_celebrations_month_week";
  DROP TYPE "public"."enum__celebrations_v_version_month_week";`)
}
