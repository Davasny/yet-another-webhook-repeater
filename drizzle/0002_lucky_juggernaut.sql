CREATE TABLE "webhook_event_favorite" (
	"id" text PRIMARY KEY NOT NULL,
	"project_id" text NOT NULL,
	"webhook_event_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "webhook_event_favorite" ADD CONSTRAINT "webhook_event_favorite_project_id_project_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."project"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "webhook_event_favorite" ADD CONSTRAINT "webhook_event_favorite_webhook_event_id_webhook_event_id_fk" FOREIGN KEY ("webhook_event_id") REFERENCES "public"."webhook_event"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "webhook_event_favorite_project_created_at_idx" ON "webhook_event_favorite" USING btree ("project_id","created_at");--> statement-breakpoint
CREATE INDEX "webhook_event_favorite_event_id_idx" ON "webhook_event_favorite" USING btree ("webhook_event_id");--> statement-breakpoint
CREATE UNIQUE INDEX "webhook_event_favorite_project_event_uidx" ON "webhook_event_favorite" USING btree ("project_id","webhook_event_id");