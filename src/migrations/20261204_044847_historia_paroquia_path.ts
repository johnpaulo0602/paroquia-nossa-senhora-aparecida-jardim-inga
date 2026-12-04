import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "highlights" ALTER COLUMN "internal_path" SET DATA TYPE text;
  UPDATE "highlights" SET "internal_path" = '/historia-paroquia' WHERE "internal_path" = '/paroquia';
  DROP TYPE "public"."enum_highlights_internal_path";
  CREATE TYPE "public"."enum_highlights_internal_path" AS ENUM('/', '/comunicacao', '/agenda', '/horarios', '/secretaria', '/contato', '/historia-paroquia', '/padroeira', '/equipe', '/comunidades', '/vida', '/vida/batismo', '/vida/catequese', '/vida/matrimonio', '/vida/pastorais', '/vida/in-cordibus-pastorum', '/vida/espiritualidade', '/vida/mural-do-dizimo', '/projetos', '/contribuir');
  ALTER TABLE "highlights" ALTER COLUMN "internal_path" SET DATA TYPE "public"."enum_highlights_internal_path" USING "internal_path"::"public"."enum_highlights_internal_path";
  ALTER TABLE "_highlights_v" ALTER COLUMN "version_internal_path" SET DATA TYPE text;
  UPDATE "_highlights_v" SET "version_internal_path" = '/historia-paroquia' WHERE "version_internal_path" = '/paroquia';
  DROP TYPE "public"."enum__highlights_v_version_internal_path";
  CREATE TYPE "public"."enum__highlights_v_version_internal_path" AS ENUM('/', '/comunicacao', '/agenda', '/horarios', '/secretaria', '/contato', '/historia-paroquia', '/padroeira', '/equipe', '/comunidades', '/vida', '/vida/batismo', '/vida/catequese', '/vida/matrimonio', '/vida/pastorais', '/vida/in-cordibus-pastorum', '/vida/espiritualidade', '/vida/mural-do-dizimo', '/projetos', '/contribuir');
  ALTER TABLE "_highlights_v" ALTER COLUMN "version_internal_path" SET DATA TYPE "public"."enum__highlights_v_version_internal_path" USING "version_internal_path"::"public"."enum__highlights_v_version_internal_path";
  ALTER TABLE "notices" ALTER COLUMN "internal_path" SET DATA TYPE text;
  UPDATE "notices" SET "internal_path" = '/historia-paroquia' WHERE "internal_path" = '/paroquia';
  DROP TYPE "public"."enum_notices_internal_path";
  CREATE TYPE "public"."enum_notices_internal_path" AS ENUM('/', '/comunicacao', '/agenda', '/horarios', '/secretaria', '/contato', '/historia-paroquia', '/padroeira', '/equipe', '/comunidades', '/vida', '/vida/batismo', '/vida/catequese', '/vida/matrimonio', '/vida/pastorais', '/vida/in-cordibus-pastorum', '/vida/espiritualidade', '/vida/mural-do-dizimo', '/projetos', '/contribuir');
  ALTER TABLE "notices" ALTER COLUMN "internal_path" SET DATA TYPE "public"."enum_notices_internal_path" USING "internal_path"::"public"."enum_notices_internal_path";
  ALTER TABLE "_notices_v" ALTER COLUMN "version_internal_path" SET DATA TYPE text;
  UPDATE "_notices_v" SET "version_internal_path" = '/historia-paroquia' WHERE "version_internal_path" = '/paroquia';
  DROP TYPE "public"."enum__notices_v_version_internal_path";
  CREATE TYPE "public"."enum__notices_v_version_internal_path" AS ENUM('/', '/comunicacao', '/agenda', '/horarios', '/secretaria', '/contato', '/historia-paroquia', '/padroeira', '/equipe', '/comunidades', '/vida', '/vida/batismo', '/vida/catequese', '/vida/matrimonio', '/vida/pastorais', '/vida/in-cordibus-pastorum', '/vida/espiritualidade', '/vida/mural-do-dizimo', '/projetos', '/contribuir');
  ALTER TABLE "_notices_v" ALTER COLUMN "version_internal_path" SET DATA TYPE "public"."enum__notices_v_version_internal_path" USING "version_internal_path"::"public"."enum__notices_v_version_internal_path";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "highlights" ALTER COLUMN "internal_path" SET DATA TYPE text;
  UPDATE "highlights" SET "internal_path" = '/paroquia' WHERE "internal_path" = '/historia-paroquia';
  DROP TYPE "public"."enum_highlights_internal_path";
  CREATE TYPE "public"."enum_highlights_internal_path" AS ENUM('/', '/comunicacao', '/agenda', '/horarios', '/secretaria', '/contato', '/paroquia', '/padroeira', '/equipe', '/comunidades', '/vida', '/vida/batismo', '/vida/catequese', '/vida/matrimonio', '/vida/pastorais', '/vida/in-cordibus-pastorum', '/vida/espiritualidade', '/vida/mural-do-dizimo', '/projetos', '/contribuir');
  ALTER TABLE "highlights" ALTER COLUMN "internal_path" SET DATA TYPE "public"."enum_highlights_internal_path" USING "internal_path"::"public"."enum_highlights_internal_path";
  ALTER TABLE "_highlights_v" ALTER COLUMN "version_internal_path" SET DATA TYPE text;
  UPDATE "_highlights_v" SET "version_internal_path" = '/paroquia' WHERE "version_internal_path" = '/historia-paroquia';
  DROP TYPE "public"."enum__highlights_v_version_internal_path";
  CREATE TYPE "public"."enum__highlights_v_version_internal_path" AS ENUM('/', '/comunicacao', '/agenda', '/horarios', '/secretaria', '/contato', '/paroquia', '/padroeira', '/equipe', '/comunidades', '/vida', '/vida/batismo', '/vida/catequese', '/vida/matrimonio', '/vida/pastorais', '/vida/in-cordibus-pastorum', '/vida/espiritualidade', '/vida/mural-do-dizimo', '/projetos', '/contribuir');
  ALTER TABLE "_highlights_v" ALTER COLUMN "version_internal_path" SET DATA TYPE "public"."enum__highlights_v_version_internal_path" USING "version_internal_path"::"public"."enum__highlights_v_version_internal_path";
  ALTER TABLE "notices" ALTER COLUMN "internal_path" SET DATA TYPE text;
  UPDATE "notices" SET "internal_path" = '/paroquia' WHERE "internal_path" = '/historia-paroquia';
  DROP TYPE "public"."enum_notices_internal_path";
  CREATE TYPE "public"."enum_notices_internal_path" AS ENUM('/', '/comunicacao', '/agenda', '/horarios', '/secretaria', '/contato', '/paroquia', '/padroeira', '/equipe', '/comunidades', '/vida', '/vida/batismo', '/vida/catequese', '/vida/matrimonio', '/vida/pastorais', '/vida/in-cordibus-pastorum', '/vida/espiritualidade', '/vida/mural-do-dizimo', '/projetos', '/contribuir');
  ALTER TABLE "notices" ALTER COLUMN "internal_path" SET DATA TYPE "public"."enum_notices_internal_path" USING "internal_path"::"public"."enum_notices_internal_path";
  ALTER TABLE "_notices_v" ALTER COLUMN "version_internal_path" SET DATA TYPE text;
  UPDATE "_notices_v" SET "version_internal_path" = '/paroquia' WHERE "version_internal_path" = '/historia-paroquia';
  DROP TYPE "public"."enum__notices_v_version_internal_path";
  CREATE TYPE "public"."enum__notices_v_version_internal_path" AS ENUM('/', '/comunicacao', '/agenda', '/horarios', '/secretaria', '/contato', '/paroquia', '/padroeira', '/equipe', '/comunidades', '/vida', '/vida/batismo', '/vida/catequese', '/vida/matrimonio', '/vida/pastorais', '/vida/in-cordibus-pastorum', '/vida/espiritualidade', '/vida/mural-do-dizimo', '/projetos', '/contribuir');
  ALTER TABLE "_notices_v" ALTER COLUMN "version_internal_path" SET DATA TYPE "public"."enum__notices_v_version_internal_path" USING "version_internal_path"::"public"."enum__notices_v_version_internal_path";`)
}
