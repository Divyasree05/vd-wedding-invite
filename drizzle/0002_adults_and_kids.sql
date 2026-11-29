ALTER TABLE "rsvps" ADD COLUMN "muhurtham_adults" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "rsvps" ADD COLUMN "muhurtham_kids" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "rsvps" ADD COLUMN "reception_adults" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "rsvps" ADD COLUMN "reception_kids" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
-- replies sent before adults/kids existed: count everyone as adults
UPDATE "rsvps" SET "muhurtham_adults" = "muhurtham_count", "reception_adults" = "reception_count";
