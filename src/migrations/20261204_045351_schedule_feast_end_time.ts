import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_celebrations_end_time" AS ENUM('05:00', '05:15', '05:30', '05:45', '06:00', '06:15', '06:30', '06:45', '07:00', '07:15', '07:30', '07:45', '08:00', '08:15', '08:30', '08:45', '09:00', '09:15', '09:30', '09:45', '10:00', '10:15', '10:30', '10:45', '11:00', '11:15', '11:30', '11:45', '12:00', '12:15', '12:30', '12:45', '13:00', '13:15', '13:30', '13:45', '14:00', '14:15', '14:30', '14:45', '15:00', '15:15', '15:30', '15:45', '16:00', '16:15', '16:30', '16:45', '17:00', '17:15', '17:30', '17:45', '18:00', '18:15', '18:30', '18:45', '19:00', '19:15', '19:30', '19:45', '20:00', '20:15', '20:30', '20:45', '21:00', '21:15', '21:30', '21:45', '22:00', '22:15', '22:30', '22:45', '23:00', '23:15', '23:30', '23:45');
  CREATE TYPE "public"."enum__celebrations_v_version_end_time" AS ENUM('05:00', '05:15', '05:30', '05:45', '06:00', '06:15', '06:30', '06:45', '07:00', '07:15', '07:30', '07:45', '08:00', '08:15', '08:30', '08:45', '09:00', '09:15', '09:30', '09:45', '10:00', '10:15', '10:30', '10:45', '11:00', '11:15', '11:30', '11:45', '12:00', '12:15', '12:30', '12:45', '13:00', '13:15', '13:30', '13:45', '14:00', '14:15', '14:30', '14:45', '15:00', '15:15', '15:30', '15:45', '16:00', '16:15', '16:30', '16:45', '17:00', '17:15', '17:30', '17:45', '18:00', '18:15', '18:30', '18:45', '19:00', '19:15', '19:30', '19:45', '20:00', '20:15', '20:30', '20:45', '21:00', '21:15', '21:30', '21:45', '22:00', '22:15', '22:30', '22:45', '23:00', '23:15', '23:30', '23:45');
  ALTER TYPE "public"."enum_celebration_exceptions_exception_type" ADD VALUE 'feast';
  ALTER TYPE "public"."enum__celebration_exceptions_v_version_exception_type" ADD VALUE 'feast';
  ALTER TABLE "celebrations" ADD COLUMN "end_time" "enum_celebrations_end_time";
  ALTER TABLE "_celebrations_v" ADD COLUMN "version_end_time" "enum__celebrations_v_version_end_time";
  ALTER TABLE "celebration_exceptions" ADD COLUMN "feast_name" varchar;
  ALTER TABLE "_celebration_exceptions_v" ADD COLUMN "version_feast_name" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "celebration_exceptions" ALTER COLUMN "exception_type" SET DATA TYPE text;
  ALTER TABLE "celebration_exceptions" ALTER COLUMN "exception_type" SET DEFAULT 'cancellation'::text;
  DROP TYPE "public"."enum_celebration_exceptions_exception_type";
  CREATE TYPE "public"."enum_celebration_exceptions_exception_type" AS ENUM('cancellation', 'change', 'extra');
  ALTER TABLE "celebration_exceptions" ALTER COLUMN "exception_type" SET DEFAULT 'cancellation'::"public"."enum_celebration_exceptions_exception_type";
  ALTER TABLE "celebration_exceptions" ALTER COLUMN "exception_type" SET DATA TYPE "public"."enum_celebration_exceptions_exception_type" USING "exception_type"::"public"."enum_celebration_exceptions_exception_type";
  ALTER TABLE "_celebration_exceptions_v" ALTER COLUMN "version_exception_type" SET DATA TYPE text;
  ALTER TABLE "_celebration_exceptions_v" ALTER COLUMN "version_exception_type" SET DEFAULT 'cancellation'::text;
  DROP TYPE "public"."enum__celebration_exceptions_v_version_exception_type";
  CREATE TYPE "public"."enum__celebration_exceptions_v_version_exception_type" AS ENUM('cancellation', 'change', 'extra');
  ALTER TABLE "_celebration_exceptions_v" ALTER COLUMN "version_exception_type" SET DEFAULT 'cancellation'::"public"."enum__celebration_exceptions_v_version_exception_type";
  ALTER TABLE "_celebration_exceptions_v" ALTER COLUMN "version_exception_type" SET DATA TYPE "public"."enum__celebration_exceptions_v_version_exception_type" USING "version_exception_type"::"public"."enum__celebration_exceptions_v_version_exception_type";
  ALTER TABLE "celebrations" DROP COLUMN "end_time";
  ALTER TABLE "_celebrations_v" DROP COLUMN "version_end_time";
  ALTER TABLE "celebration_exceptions" DROP COLUMN "feast_name";
  ALTER TABLE "_celebration_exceptions_v" DROP COLUMN "version_feast_name";
  DROP TYPE "public"."enum_celebrations_end_time";
  DROP TYPE "public"."enum__celebrations_v_version_end_time";`)
}
