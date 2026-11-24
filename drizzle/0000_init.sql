CREATE TABLE "rsvps" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"full_name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text,
	"side" text,
	"message" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"muhurtham_status" text,
	"muhurtham_count" integer DEFAULT 0 NOT NULL,
	"reception_status" text,
	"reception_count" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "rsvps_email_unique" UNIQUE("email")
);
