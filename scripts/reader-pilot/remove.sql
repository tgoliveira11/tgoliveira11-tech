BEGIN;
DO $$
DECLARE relation text;
BEGIN
  IF current_database() NOT IN ('site_audit_smoke', 'reader_pilot') THEN
    RAISE EXCEPTION 'Requires a disposable reader fixture';
  END IF;
  FOREACH relation IN ARRAY ARRAY['posts','post_tags','categories','tags','assets','blog_settings','redirects']
  LOOP
    EXECUTE format('DROP TRIGGER reader_revision ON public.%I', relation);
  END LOOP;
END $$;
DROP FUNCTION reader_pilot.changed();
DROP TABLE reader_pilot.epoch;
DROP SCHEMA reader_pilot;
COMMIT;
