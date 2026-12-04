import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_projects_highlights_icon" AS ENUM('ticket', 'calendar', 'clock', 'map-pin', 'package', 'users', 'hand-heart');
  CREATE TYPE "public"."enum__projects_v_version_highlights_icon" AS ENUM('ticket', 'calendar', 'clock', 'map-pin', 'package', 'users', 'hand-heart');
  CREATE TYPE "public"."enum_contribution_page_destinations_icon" AS ENUM('church', 'hand-heart', 'book-open', 'users', 'heart-handshake');
  CREATE TYPE "public"."enum_site_settings_pix_key_type" AS ENUM('cnpj', 'email', 'phone', 'random');
  CREATE TABLE "projects_highlights" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "enum_projects_highlights_icon" DEFAULT 'ticket',
  	"label" varchar
  );
  
  CREATE TABLE "_projects_v_version_highlights" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"icon" "enum__projects_v_version_highlights_icon" DEFAULT 'ticket',
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "contribution_page_destinations" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "enum_contribution_page_destinations_icon" DEFAULT 'church' NOT NULL,
  	"title" varchar NOT NULL,
  	"description" varchar NOT NULL
  );
  
  CREATE TABLE "contribution_page_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"answer" varchar NOT NULL
  );
  
  CREATE TABLE "contribution_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"accountability_url" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "projects" ADD COLUMN "cta_href" varchar;
  ALTER TABLE "projects" ADD COLUMN "is_campaign" boolean DEFAULT false;
  ALTER TABLE "_projects_v" ADD COLUMN "version_cta_href" varchar;
  ALTER TABLE "_projects_v" ADD COLUMN "version_is_campaign" boolean DEFAULT false;
  ALTER TABLE "site_settings" ADD COLUMN "pix_key_type" "enum_site_settings_pix_key_type";
  ALTER TABLE "site_settings" ADD COLUMN "pix_key" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "pix_beneficiary_name" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "pix_cnpj" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "pix_city" varchar;
  ALTER TABLE "projects_highlights" ADD CONSTRAINT "projects_highlights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_version_highlights" ADD CONSTRAINT "_projects_v_version_highlights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "contribution_page_destinations" ADD CONSTRAINT "contribution_page_destinations_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."contribution_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "contribution_page_faq" ADD CONSTRAINT "contribution_page_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."contribution_page"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "projects_highlights_order_idx" ON "projects_highlights" USING btree ("_order");
  CREATE INDEX "projects_highlights_parent_id_idx" ON "projects_highlights" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_version_highlights_order_idx" ON "_projects_v_version_highlights" USING btree ("_order");
  CREATE INDEX "_projects_v_version_highlights_parent_id_idx" ON "_projects_v_version_highlights" USING btree ("_parent_id");
  CREATE INDEX "contribution_page_destinations_order_idx" ON "contribution_page_destinations" USING btree ("_order");
  CREATE INDEX "contribution_page_destinations_parent_id_idx" ON "contribution_page_destinations" USING btree ("_parent_id");
  CREATE INDEX "contribution_page_faq_order_idx" ON "contribution_page_faq" USING btree ("_order");
  CREATE INDEX "contribution_page_faq_parent_id_idx" ON "contribution_page_faq" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "projects_highlights" CASCADE;
  DROP TABLE "_projects_v_version_highlights" CASCADE;
  DROP TABLE "contribution_page_destinations" CASCADE;
  DROP TABLE "contribution_page_faq" CASCADE;
  DROP TABLE "contribution_page" CASCADE;
  ALTER TABLE "projects" DROP COLUMN "cta_href";
  ALTER TABLE "projects" DROP COLUMN "is_campaign";
  ALTER TABLE "_projects_v" DROP COLUMN "version_cta_href";
  ALTER TABLE "_projects_v" DROP COLUMN "version_is_campaign";
  ALTER TABLE "site_settings" DROP COLUMN "pix_key_type";
  ALTER TABLE "site_settings" DROP COLUMN "pix_key";
  ALTER TABLE "site_settings" DROP COLUMN "pix_beneficiary_name";
  ALTER TABLE "site_settings" DROP COLUMN "pix_cnpj";
  ALTER TABLE "site_settings" DROP COLUMN "pix_city";
  DROP TYPE "public"."enum_projects_highlights_icon";
  DROP TYPE "public"."enum__projects_v_version_highlights_icon";
  DROP TYPE "public"."enum_contribution_page_destinations_icon";
  DROP TYPE "public"."enum_site_settings_pix_key_type";`)
}
