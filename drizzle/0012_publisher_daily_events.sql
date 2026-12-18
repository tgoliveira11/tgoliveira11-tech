CREATE TABLE "publisher_daily_events" (
	"day" date NOT NULL,
	"event" text NOT NULL,
	"outcome" text NOT NULL,
	"count" integer DEFAULT 1 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "publisher_day_event_outcome" ON "publisher_daily_events" USING btree ("day","event","outcome");