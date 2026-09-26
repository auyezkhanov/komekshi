CREATE TABLE "master_photos" (
	"id" text PRIMARY KEY NOT NULL,
	"master_id" text NOT NULL,
	"kind" text NOT NULL,
	"content_type" text NOT NULL,
	"data" "bytea" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN "note" text;--> statement-breakpoint
ALTER TABLE "master_photos" ADD CONSTRAINT "master_photos_master_id_master_profiles_user_id_fk" FOREIGN KEY ("master_id") REFERENCES "public"."master_profiles"("user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "master_photos_master_idx" ON "master_photos" USING btree ("master_id");--> statement-breakpoint
CREATE UNIQUE INDEX "master_photos_one_avatar_idx" ON "master_photos" USING btree ("master_id") WHERE "master_photos"."kind" = 'avatar';