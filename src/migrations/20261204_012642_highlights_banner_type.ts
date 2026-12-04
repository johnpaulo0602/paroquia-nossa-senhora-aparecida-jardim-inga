import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_highlights_banner_type" AS ENUM('art', 'photo');
  CREATE TYPE "public"."enum__highlights_v_version_banner_type" AS ENUM('art', 'photo');
  ALTER TABLE "highlights" ADD COLUMN "banner_type" "enum_highlights_banner_type" DEFAULT 'photo';
  ALTER TABLE "highlights" ADD COLUMN "art_desktop_id" integer;
  ALTER TABLE "highlights" ADD COLUMN "art_mobile_id" integer;
  ALTER TABLE "highlights" ADD COLUMN "alt_text" varchar;
  ALTER TABLE "_highlights_v" ADD COLUMN "version_banner_type" "enum__highlights_v_version_banner_type" DEFAULT 'photo';
  ALTER TABLE "_highlights_v" ADD COLUMN "version_art_desktop_id" integer;
  ALTER TABLE "_highlights_v" ADD COLUMN "version_art_mobile_id" integer;
  ALTER TABLE "_highlights_v" ADD COLUMN "version_alt_text" varchar;
  ALTER TABLE "highlights" ADD CONSTRAINT "highlights_art_desktop_id_media_id_fk" FOREIGN KEY ("art_desktop_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "highlights" ADD CONSTRAINT "highlights_art_mobile_id_media_id_fk" FOREIGN KEY ("art_mobile_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_highlights_v" ADD CONSTRAINT "_highlights_v_version_art_desktop_id_media_id_fk" FOREIGN KEY ("version_art_desktop_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_highlights_v" ADD CONSTRAINT "_highlights_v_version_art_mobile_id_media_id_fk" FOREIGN KEY ("version_art_mobile_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "highlights_art_desktop_idx" ON "highlights" USING btree ("art_desktop_id");
  CREATE INDEX "highlights_art_mobile_idx" ON "highlights" USING btree ("art_mobile_id");
  CREATE INDEX "_highlights_v_version_version_art_desktop_idx" ON "_highlights_v" USING btree ("version_art_desktop_id");
  CREATE INDEX "_highlights_v_version_version_art_mobile_idx" ON "_highlights_v" USING btree ("version_art_mobile_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "highlights" DROP CONSTRAINT "highlights_art_desktop_id_media_id_fk";
  
  ALTER TABLE "highlights" DROP CONSTRAINT "highlights_art_mobile_id_media_id_fk";
  
  ALTER TABLE "_highlights_v" DROP CONSTRAINT "_highlights_v_version_art_desktop_id_media_id_fk";
  
  ALTER TABLE "_highlights_v" DROP CONSTRAINT "_highlights_v_version_art_mobile_id_media_id_fk";
  
  DROP INDEX "highlights_art_desktop_idx";
  DROP INDEX "highlights_art_mobile_idx";
  DROP INDEX "_highlights_v_version_version_art_desktop_idx";
  DROP INDEX "_highlights_v_version_version_art_mobile_idx";
  ALTER TABLE "highlights" DROP COLUMN "banner_type";
  ALTER TABLE "highlights" DROP COLUMN "art_desktop_id";
  ALTER TABLE "highlights" DROP COLUMN "art_mobile_id";
  ALTER TABLE "highlights" DROP COLUMN "alt_text";
  ALTER TABLE "_highlights_v" DROP COLUMN "version_banner_type";
  ALTER TABLE "_highlights_v" DROP COLUMN "version_art_desktop_id";
  ALTER TABLE "_highlights_v" DROP COLUMN "version_art_mobile_id";
  ALTER TABLE "_highlights_v" DROP COLUMN "version_alt_text";
  DROP TYPE "public"."enum_highlights_banner_type";
  DROP TYPE "public"."enum__highlights_v_version_banner_type";`)
}
