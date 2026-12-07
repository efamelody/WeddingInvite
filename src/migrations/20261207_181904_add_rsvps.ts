import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_rsvps_status" AS ENUM('attending', 'unable', 'pending');
  CREATE TYPE "public"."enum_rsvps_session" AS ENUM('11:00 AM', '1:00 PM');
  CREATE TYPE "public"."enum_rsvps_avatar_wardrobe" AS ENUM('women', 'men');
  CREATE TYPE "public"."enum_rsvps_avatar_outfit_color" AS ENUM('original', 'Sage', 'Dusty rose', 'Lilac', 'Peach', 'Teal', 'Midnight');
  CREATE TYPE "public"."enum__rsvps_v_version_status" AS ENUM('attending', 'unable', 'pending');
  CREATE TYPE "public"."enum__rsvps_v_version_session" AS ENUM('11:00 AM', '1:00 PM');
  CREATE TYPE "public"."enum__rsvps_v_version_avatar_wardrobe" AS ENUM('women', 'men');
  CREATE TYPE "public"."enum__rsvps_v_version_avatar_outfit_color" AS ENUM('original', 'Sage', 'Dusty rose', 'Lilac', 'Peach', 'Teal', 'Midnight');
  CREATE TABLE "rsvps" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"status" "enum_rsvps_status" DEFAULT 'pending' NOT NULL,
  	"pax" numeric DEFAULT 1 NOT NULL,
  	"session" "enum_rsvps_session" DEFAULT '11:00 AM' NOT NULL,
  	"wish" varchar,
  	"avatar_wardrobe" "enum_rsvps_avatar_wardrobe" NOT NULL,
  	"avatar_body" numeric NOT NULL,
  	"avatar_outfit" numeric NOT NULL,
  	"avatar_face" numeric NOT NULL,
  	"avatar_hair" numeric NOT NULL,
  	"avatar_accessory" numeric NOT NULL,
  	"avatar_outfit_color" "enum_rsvps_avatar_outfit_color" DEFAULT 'original' NOT NULL,
  	"edit_token" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "rsvps_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer
  );
  
  CREATE TABLE "_rsvps_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_name" varchar NOT NULL,
  	"version_status" "enum__rsvps_v_version_status" DEFAULT 'pending' NOT NULL,
  	"version_pax" numeric DEFAULT 1 NOT NULL,
  	"version_session" "enum__rsvps_v_version_session" DEFAULT '11:00 AM' NOT NULL,
  	"version_wish" varchar,
  	"version_avatar_wardrobe" "enum__rsvps_v_version_avatar_wardrobe" NOT NULL,
  	"version_avatar_body" numeric NOT NULL,
  	"version_avatar_outfit" numeric NOT NULL,
  	"version_avatar_face" numeric NOT NULL,
  	"version_avatar_hair" numeric NOT NULL,
  	"version_avatar_accessory" numeric NOT NULL,
  	"version_avatar_outfit_color" "enum__rsvps_v_version_avatar_outfit_color" DEFAULT 'original' NOT NULL,
  	"version_edit_token" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_rsvps_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "rsvps_id" integer;
  ALTER TABLE "rsvps_rels" ADD CONSTRAINT "rsvps_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."rsvps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rsvps_rels" ADD CONSTRAINT "rsvps_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rsvps_v" ADD CONSTRAINT "_rsvps_v_parent_id_rsvps_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."rsvps"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_rsvps_v_rels" ADD CONSTRAINT "_rsvps_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_rsvps_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rsvps_v_rels" ADD CONSTRAINT "_rsvps_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "rsvps_name_idx" ON "rsvps" USING btree ("name");
  CREATE INDEX "rsvps_updated_at_idx" ON "rsvps" USING btree ("updated_at");
  CREATE INDEX "rsvps_created_at_idx" ON "rsvps" USING btree ("created_at");
  CREATE INDEX "rsvps_rels_order_idx" ON "rsvps_rels" USING btree ("order");
  CREATE INDEX "rsvps_rels_parent_idx" ON "rsvps_rels" USING btree ("parent_id");
  CREATE INDEX "rsvps_rels_path_idx" ON "rsvps_rels" USING btree ("path");
  CREATE INDEX "rsvps_rels_admins_id_idx" ON "rsvps_rels" USING btree ("admins_id");
  CREATE INDEX "_rsvps_v_parent_idx" ON "_rsvps_v" USING btree ("parent_id");
  CREATE INDEX "_rsvps_v_version_version_name_idx" ON "_rsvps_v" USING btree ("version_name");
  CREATE INDEX "_rsvps_v_version_version_updated_at_idx" ON "_rsvps_v" USING btree ("version_updated_at");
  CREATE INDEX "_rsvps_v_version_version_created_at_idx" ON "_rsvps_v" USING btree ("version_created_at");
  CREATE INDEX "_rsvps_v_created_at_idx" ON "_rsvps_v" USING btree ("created_at");
  CREATE INDEX "_rsvps_v_updated_at_idx" ON "_rsvps_v" USING btree ("updated_at");
  CREATE INDEX "_rsvps_v_rels_order_idx" ON "_rsvps_v_rels" USING btree ("order");
  CREATE INDEX "_rsvps_v_rels_parent_idx" ON "_rsvps_v_rels" USING btree ("parent_id");
  CREATE INDEX "_rsvps_v_rels_path_idx" ON "_rsvps_v_rels" USING btree ("path");
  CREATE INDEX "_rsvps_v_rels_admins_id_idx" ON "_rsvps_v_rels" USING btree ("admins_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_rsvps_fk" FOREIGN KEY ("rsvps_id") REFERENCES "public"."rsvps"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_rsvps_id_idx" ON "payload_locked_documents_rels" USING btree ("rsvps_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "rsvps" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "rsvps_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_rsvps_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_rsvps_v_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "rsvps" CASCADE;
  DROP TABLE "rsvps_rels" CASCADE;
  DROP TABLE "_rsvps_v" CASCADE;
  DROP TABLE "_rsvps_v_rels" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_rsvps_fk";
  
  DROP INDEX IF EXISTS "payload_locked_documents_rels_rsvps_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "rsvps_id";
  DROP TYPE "public"."enum_rsvps_status";
  DROP TYPE "public"."enum_rsvps_session";
  DROP TYPE "public"."enum_rsvps_avatar_wardrobe";
  DROP TYPE "public"."enum_rsvps_avatar_outfit_color";
  DROP TYPE "public"."enum__rsvps_v_version_status";
  DROP TYPE "public"."enum__rsvps_v_version_session";
  DROP TYPE "public"."enum__rsvps_v_version_avatar_wardrobe";
  DROP TYPE "public"."enum__rsvps_v_version_avatar_outfit_color";`)
}
