import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "sacrament_guides_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar
  );
  
  CREATE TABLE "_sacrament_guides_v_version_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar,
  	"_uuid" varchar
  );
  
  ALTER TABLE "sacrament_guides_faq" ADD CONSTRAINT "sacrament_guides_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."sacrament_guides"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_sacrament_guides_v_version_faq" ADD CONSTRAINT "_sacrament_guides_v_version_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_sacrament_guides_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "sacrament_guides_faq_order_idx" ON "sacrament_guides_faq" USING btree ("_order");
  CREATE INDEX "sacrament_guides_faq_parent_id_idx" ON "sacrament_guides_faq" USING btree ("_parent_id");
  CREATE INDEX "_sacrament_guides_v_version_faq_order_idx" ON "_sacrament_guides_v_version_faq" USING btree ("_order");
  CREATE INDEX "_sacrament_guides_v_version_faq_parent_id_idx" ON "_sacrament_guides_v_version_faq" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "sacrament_guides_faq" CASCADE;
  DROP TABLE "_sacrament_guides_v_version_faq" CASCADE;`)
}
