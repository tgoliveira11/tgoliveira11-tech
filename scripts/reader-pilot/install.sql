-- Manual fixture only. Intentionally outside production migrations.
BEGIN;
DO $$ BEGIN
  IF current_database() NOT IN ('site_audit_smoke', 'reader_pilot') THEN
    RAISE EXCEPTION 'Requires a disposable reader fixture';
  END IF;
END $$;
CREATE SCHEMA reader_pilot;
CREATE TABLE reader_pilot.epoch (
  singleton boolean PRIMARY KEY CHECK (singleton),
  revision uuid NOT NULL DEFAULT gen_random_uuid()
);
INSERT INTO reader_pilot.epoch (singleton) VALUES (true);
CREATE FUNCTION reader_pilot.changed() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  UPDATE reader_pilot.epoch SET revision = gen_random_uuid();
  RETURN NULL;
END $$;
DO $$
DECLARE relation text;
BEGIN
  FOREACH relation IN ARRAY ARRAY['posts','post_tags','categories','tags','assets','blog_settings','redirects']
  LOOP
    EXECUTE format('CREATE TRIGGER reader_revision AFTER INSERT OR UPDATE OR DELETE OR TRUNCATE
      ON public.%I FOR EACH STATEMENT EXECUTE FUNCTION reader_pilot.changed()', relation);
  END LOOP;
END $$;
COMMIT;
