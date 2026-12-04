import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_events_weekdays" AS ENUM('sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday');
  CREATE TYPE "public"."enum_events_start_time" AS ENUM('00:00', '00:15', '00:30', '00:45', '01:00', '01:15', '01:30', '01:45', '02:00', '02:15', '02:30', '02:45', '03:00', '03:15', '03:30', '03:45', '04:00', '04:15', '04:30', '04:45', '05:00', '05:15', '05:30', '05:45', '06:00', '06:15', '06:30', '06:45', '07:00', '07:15', '07:30', '07:45', '08:00', '08:15', '08:30', '08:45', '09:00', '09:15', '09:30', '09:45', '10:00', '10:15', '10:30', '10:45', '11:00', '11:15', '11:30', '11:45', '12:00', '12:15', '12:30', '12:45', '13:00', '13:15', '13:30', '13:45', '14:00', '14:15', '14:30', '14:45', '15:00', '15:15', '15:30', '15:45', '16:00', '16:15', '16:30', '16:45', '17:00', '17:15', '17:30', '17:45', '18:00', '18:15', '18:30', '18:45', '19:00', '19:15', '19:30', '19:45', '20:00', '20:15', '20:30', '20:45', '21:00', '21:15', '21:30', '21:45', '22:00', '22:15', '22:30', '22:45', '23:00', '23:15', '23:30', '23:45');
  CREATE TYPE "public"."enum_events_end_time" AS ENUM('00:00', '00:15', '00:30', '00:45', '01:00', '01:15', '01:30', '01:45', '02:00', '02:15', '02:30', '02:45', '03:00', '03:15', '03:30', '03:45', '04:00', '04:15', '04:30', '04:45', '05:00', '05:15', '05:30', '05:45', '06:00', '06:15', '06:30', '06:45', '07:00', '07:15', '07:30', '07:45', '08:00', '08:15', '08:30', '08:45', '09:00', '09:15', '09:30', '09:45', '10:00', '10:15', '10:30', '10:45', '11:00', '11:15', '11:30', '11:45', '12:00', '12:15', '12:30', '12:45', '13:00', '13:15', '13:30', '13:45', '14:00', '14:15', '14:30', '14:45', '15:00', '15:15', '15:30', '15:45', '16:00', '16:15', '16:30', '16:45', '17:00', '17:15', '17:30', '17:45', '18:00', '18:15', '18:30', '18:45', '19:00', '19:15', '19:30', '19:45', '20:00', '20:15', '20:30', '20:45', '21:00', '21:15', '21:30', '21:45', '22:00', '22:15', '22:30', '22:45', '23:00', '23:15', '23:30', '23:45');
  CREATE TYPE "public"."enum_events_repeat" AS ENUM('none', 'weekly', 'biweekly', 'monthly', 'daily');
  CREATE TYPE "public"."enum_events_monthly_mode" AS ENUM('weekdayOfMonth', 'lastWeekdayOfMonth', 'dayOfMonth');
  CREATE TYPE "public"."enum__events_v_version_weekdays" AS ENUM('sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday');
  CREATE TYPE "public"."enum__events_v_version_start_time" AS ENUM('00:00', '00:15', '00:30', '00:45', '01:00', '01:15', '01:30', '01:45', '02:00', '02:15', '02:30', '02:45', '03:00', '03:15', '03:30', '03:45', '04:00', '04:15', '04:30', '04:45', '05:00', '05:15', '05:30', '05:45', '06:00', '06:15', '06:30', '06:45', '07:00', '07:15', '07:30', '07:45', '08:00', '08:15', '08:30', '08:45', '09:00', '09:15', '09:30', '09:45', '10:00', '10:15', '10:30', '10:45', '11:00', '11:15', '11:30', '11:45', '12:00', '12:15', '12:30', '12:45', '13:00', '13:15', '13:30', '13:45', '14:00', '14:15', '14:30', '14:45', '15:00', '15:15', '15:30', '15:45', '16:00', '16:15', '16:30', '16:45', '17:00', '17:15', '17:30', '17:45', '18:00', '18:15', '18:30', '18:45', '19:00', '19:15', '19:30', '19:45', '20:00', '20:15', '20:30', '20:45', '21:00', '21:15', '21:30', '21:45', '22:00', '22:15', '22:30', '22:45', '23:00', '23:15', '23:30', '23:45');
  CREATE TYPE "public"."enum__events_v_version_end_time" AS ENUM('00:00', '00:15', '00:30', '00:45', '01:00', '01:15', '01:30', '01:45', '02:00', '02:15', '02:30', '02:45', '03:00', '03:15', '03:30', '03:45', '04:00', '04:15', '04:30', '04:45', '05:00', '05:15', '05:30', '05:45', '06:00', '06:15', '06:30', '06:45', '07:00', '07:15', '07:30', '07:45', '08:00', '08:15', '08:30', '08:45', '09:00', '09:15', '09:30', '09:45', '10:00', '10:15', '10:30', '10:45', '11:00', '11:15', '11:30', '11:45', '12:00', '12:15', '12:30', '12:45', '13:00', '13:15', '13:30', '13:45', '14:00', '14:15', '14:30', '14:45', '15:00', '15:15', '15:30', '15:45', '16:00', '16:15', '16:30', '16:45', '17:00', '17:15', '17:30', '17:45', '18:00', '18:15', '18:30', '18:45', '19:00', '19:15', '19:30', '19:45', '20:00', '20:15', '20:30', '20:45', '21:00', '21:15', '21:30', '21:45', '22:00', '22:15', '22:30', '22:45', '23:00', '23:15', '23:30', '23:45');
  CREATE TYPE "public"."enum__events_v_version_repeat" AS ENUM('none', 'weekly', 'biweekly', 'monthly', 'daily');
  CREATE TYPE "public"."enum__events_v_version_monthly_mode" AS ENUM('weekdayOfMonth', 'lastWeekdayOfMonth', 'dayOfMonth');
  CREATE TABLE "events_weekdays" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_events_weekdays",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "events_skip_dates" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"date" timestamp(3) with time zone,
  	"reason" varchar
  );
  
  CREATE TABLE "_events_v_version_weekdays" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__events_v_version_weekdays",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_events_v_version_skip_dates" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"date" timestamp(3) with time zone,
  	"reason" varchar,
  	"_uuid" varchar
  );
  
  ALTER TABLE "events" ADD COLUMN "pastoral_id" integer;
  ALTER TABLE "events" ADD COLUMN "start_date" timestamp(3) with time zone;
  ALTER TABLE "events" ADD COLUMN "start_time" "enum_events_start_time";
  ALTER TABLE "events" ADD COLUMN "end_time" "enum_events_end_time";
  ALTER TABLE "events" ADD COLUMN "multi_day" boolean DEFAULT false;
  ALTER TABLE "events" ADD COLUMN "end_date" timestamp(3) with time zone;
  ALTER TABLE "events" ADD COLUMN "repeat" "enum_events_repeat" DEFAULT 'none';
  ALTER TABLE "events" ADD COLUMN "monthly_mode" "enum_events_monthly_mode" DEFAULT 'weekdayOfMonth';
  ALTER TABLE "events" ADD COLUMN "repeat_until" timestamp(3) with time zone;
  ALTER TABLE "events" ADD COLUMN "schedule_summary" varchar;
  ALTER TABLE "events" ADD COLUMN "series_ends_at" timestamp(3) with time zone;
  ALTER TABLE "_events_v" ADD COLUMN "version_pastoral_id" integer;
  ALTER TABLE "_events_v" ADD COLUMN "version_start_date" timestamp(3) with time zone;
  ALTER TABLE "_events_v" ADD COLUMN "version_start_time" "enum__events_v_version_start_time";
  ALTER TABLE "_events_v" ADD COLUMN "version_end_time" "enum__events_v_version_end_time";
  ALTER TABLE "_events_v" ADD COLUMN "version_multi_day" boolean DEFAULT false;
  ALTER TABLE "_events_v" ADD COLUMN "version_end_date" timestamp(3) with time zone;
  ALTER TABLE "_events_v" ADD COLUMN "version_repeat" "enum__events_v_version_repeat" DEFAULT 'none';
  ALTER TABLE "_events_v" ADD COLUMN "version_monthly_mode" "enum__events_v_version_monthly_mode" DEFAULT 'weekdayOfMonth';
  ALTER TABLE "_events_v" ADD COLUMN "version_repeat_until" timestamp(3) with time zone;
  ALTER TABLE "_events_v" ADD COLUMN "version_schedule_summary" varchar;
  ALTER TABLE "_events_v" ADD COLUMN "version_series_ends_at" timestamp(3) with time zone;
  ALTER TABLE "events_weekdays" ADD CONSTRAINT "events_weekdays_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_skip_dates" ADD CONSTRAINT "events_skip_dates_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_version_weekdays" ADD CONSTRAINT "_events_v_version_weekdays_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_version_skip_dates" ADD CONSTRAINT "_events_v_version_skip_dates_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "events_weekdays_order_idx" ON "events_weekdays" USING btree ("order");
  CREATE INDEX "events_weekdays_parent_idx" ON "events_weekdays" USING btree ("parent_id");
  CREATE INDEX "events_skip_dates_order_idx" ON "events_skip_dates" USING btree ("_order");
  CREATE INDEX "events_skip_dates_parent_id_idx" ON "events_skip_dates" USING btree ("_parent_id");
  CREATE INDEX "_events_v_version_weekdays_order_idx" ON "_events_v_version_weekdays" USING btree ("order");
  CREATE INDEX "_events_v_version_weekdays_parent_idx" ON "_events_v_version_weekdays" USING btree ("parent_id");
  CREATE INDEX "_events_v_version_skip_dates_order_idx" ON "_events_v_version_skip_dates" USING btree ("_order");
  CREATE INDEX "_events_v_version_skip_dates_parent_id_idx" ON "_events_v_version_skip_dates" USING btree ("_parent_id");
  ALTER TABLE "events" ADD CONSTRAINT "events_pastoral_id_pastorals_id_fk" FOREIGN KEY ("pastoral_id") REFERENCES "public"."pastorals"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_events_v" ADD CONSTRAINT "_events_v_version_pastoral_id_pastorals_id_fk" FOREIGN KEY ("version_pastoral_id") REFERENCES "public"."pastorals"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "events_pastoral_idx" ON "events" USING btree ("pastoral_id");
  CREATE INDEX "events_starts_at_idx" ON "events" USING btree ("starts_at");
  CREATE INDEX "events_series_ends_at_idx" ON "events" USING btree ("series_ends_at");
  CREATE INDEX "_events_v_version_version_pastoral_idx" ON "_events_v" USING btree ("version_pastoral_id");
  CREATE INDEX "_events_v_version_version_starts_at_idx" ON "_events_v" USING btree ("version_starts_at");
  CREATE INDEX "_events_v_version_version_series_ends_at_idx" ON "_events_v" USING btree ("version_series_ends_at");`)

  // Existing events become one-time events with the same day and times, so nothing moves on
  // the site and the editor opens them already filled in. Times are rounded to the nearest
  // quarter hour, the steps the new time picker offers.
  await db.execute(backfill('events', '', 'enum_events'))
  await db.execute(backfill('_events_v', 'version_', 'enum__events_v_version'))
}

/** Fills the new schedule columns of `table` (columns prefixed by `prefix`) from starts_at/ends_at. */
const backfill = (table: string, prefix: string, enumPrefix: string) => {
  const column = (name: string) => sql.raw(`"${prefix}${name}"`)
  const tableName = sql.raw(`"${table}"`)
  const startTimeEnum = sql.raw(`"public"."${enumPrefix}_start_time"`)
  const endTimeEnum = sql.raw(`"public"."${enumPrefix}_end_time"`)
  return sql`
  WITH local AS (
    SELECT
      "id",
      ${column('starts_at')} AT TIME ZONE 'America/Sao_Paulo' AS local_start,
      ${column('ends_at')} AT TIME ZONE 'America/Sao_Paulo' AS local_end
    FROM ${tableName}
    WHERE ${column('starts_at')} IS NOT NULL AND ${column('ends_at')} IS NOT NULL AND ${column('start_date')} IS NULL
  ),
  rounded AS (
    SELECT
      "id",
      local_start::date AS start_day,
      local_end::date AS end_day,
      (round((extract(hour FROM local_start) * 60 + extract(minute FROM local_start)) / 15) * 15)::int % 1440 AS start_minutes,
      (round((extract(hour FROM local_end) * 60 + extract(minute FROM local_end)) / 15) * 15)::int % 1440 AS end_minutes
    FROM local
  ),
  labelled AS (
    SELECT
      *,
      end_day > start_day AS multi,
      lpad((start_minutes / 60)::text, 2, '0') || ':' || lpad((start_minutes % 60)::text, 2, '0') AS start_time,
      lpad((end_minutes / 60)::text, 2, '0') || ':' || lpad((end_minutes % 60)::text, 2, '0') AS end_time,
      (start_minutes / 60)::text || 'h' || CASE WHEN start_minutes % 60 = 0 THEN '' ELSE lpad((start_minutes % 60)::text, 2, '0') END AS start_label,
      (end_minutes / 60)::text || 'h' || CASE WHEN end_minutes % 60 = 0 THEN '' ELSE lpad((end_minutes % 60)::text, 2, '0') END AS end_label
    FROM rounded
  )
  UPDATE ${tableName} AS target SET
    ${column('start_date')} = (labelled.start_day + time '12:00') AT TIME ZONE 'UTC',
    ${column('start_time')} = labelled.start_time::${startTimeEnum},
    ${column('end_time')} = labelled.end_time::${endTimeEnum},
    ${column('multi_day')} = labelled.multi,
    ${column('end_date')} = CASE WHEN labelled.multi THEN (labelled.end_day + time '12:00') AT TIME ZONE 'UTC' END,
    ${column('repeat')} = 'none',
    ${column('series_ends_at')} = target.${column('ends_at')},
    ${column('schedule_summary')} = to_char(labelled.start_day, 'DD/MM/YYYY')
      || CASE WHEN labelled.multi
        THEN ' a ' || to_char(labelled.end_day, 'DD/MM/YYYY') || ', das ' || labelled.start_label || ' do primeiro dia às ' || labelled.end_label || ' do último'
        ELSE ', das ' || labelled.start_label || ' às ' || labelled.end_label
      END
  FROM labelled
  WHERE target."id" = labelled."id"`
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "events_weekdays" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "events_skip_dates" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_events_v_version_weekdays" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_events_v_version_skip_dates" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "events_weekdays" CASCADE;
  DROP TABLE "events_skip_dates" CASCADE;
  DROP TABLE "_events_v_version_weekdays" CASCADE;
  DROP TABLE "_events_v_version_skip_dates" CASCADE;
  ALTER TABLE "events" DROP CONSTRAINT "events_pastoral_id_pastorals_id_fk";
  
  ALTER TABLE "_events_v" DROP CONSTRAINT "_events_v_version_pastoral_id_pastorals_id_fk";
  
  DROP INDEX "events_pastoral_idx";
  DROP INDEX "events_starts_at_idx";
  DROP INDEX "events_series_ends_at_idx";
  DROP INDEX "_events_v_version_version_pastoral_idx";
  DROP INDEX "_events_v_version_version_starts_at_idx";
  DROP INDEX "_events_v_version_version_series_ends_at_idx";
  ALTER TABLE "events" DROP COLUMN "pastoral_id";
  ALTER TABLE "events" DROP COLUMN "start_date";
  ALTER TABLE "events" DROP COLUMN "start_time";
  ALTER TABLE "events" DROP COLUMN "end_time";
  ALTER TABLE "events" DROP COLUMN "multi_day";
  ALTER TABLE "events" DROP COLUMN "end_date";
  ALTER TABLE "events" DROP COLUMN "repeat";
  ALTER TABLE "events" DROP COLUMN "monthly_mode";
  ALTER TABLE "events" DROP COLUMN "repeat_until";
  ALTER TABLE "events" DROP COLUMN "schedule_summary";
  ALTER TABLE "events" DROP COLUMN "series_ends_at";
  ALTER TABLE "_events_v" DROP COLUMN "version_pastoral_id";
  ALTER TABLE "_events_v" DROP COLUMN "version_start_date";
  ALTER TABLE "_events_v" DROP COLUMN "version_start_time";
  ALTER TABLE "_events_v" DROP COLUMN "version_end_time";
  ALTER TABLE "_events_v" DROP COLUMN "version_multi_day";
  ALTER TABLE "_events_v" DROP COLUMN "version_end_date";
  ALTER TABLE "_events_v" DROP COLUMN "version_repeat";
  ALTER TABLE "_events_v" DROP COLUMN "version_monthly_mode";
  ALTER TABLE "_events_v" DROP COLUMN "version_repeat_until";
  ALTER TABLE "_events_v" DROP COLUMN "version_schedule_summary";
  ALTER TABLE "_events_v" DROP COLUMN "version_series_ends_at";
  DROP TYPE "public"."enum_events_weekdays";
  DROP TYPE "public"."enum_events_start_time";
  DROP TYPE "public"."enum_events_end_time";
  DROP TYPE "public"."enum_events_repeat";
  DROP TYPE "public"."enum_events_monthly_mode";
  DROP TYPE "public"."enum__events_v_version_weekdays";
  DROP TYPE "public"."enum__events_v_version_start_time";
  DROP TYPE "public"."enum__events_v_version_end_time";
  DROP TYPE "public"."enum__events_v_version_repeat";
  DROP TYPE "public"."enum__events_v_version_monthly_mode";`)
}
