ALTER TABLE "rsvps" ADD COLUMN "veg_count" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "rsvps" ADD COLUMN "nonveg_count" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "rsvps" ADD COLUMN "reminder_sent_at" timestamp with time zone;