-- Disposable database only. Install before publishing the first catalog.
BEGIN;
DO $$ BEGIN
  IF current_database() <> 'site_audit_smoke' THEN RAISE EXCEPTION 'Disposable fixture required'; END IF;
END $$;
CREATE TABLE reader_pilot.catalog (
  singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton),
  binding text NOT NULL, generation uuid NOT NULL, writer xid8 NOT NULL
);
CREATE FUNCTION reader_pilot.require_fence() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NOT EXISTS (SELECT FROM reader_pilot.catalog WHERE writer=pg_current_xact_id()) THEN
    RAISE EXCEPTION 'Coordinated catalog writer required';
  END IF;
  RETURN NULL;
END $$;
DO $$ DECLARE relation text;
BEGIN
  FOREACH relation IN ARRAY ARRAY['posts','post_tags','tags','categories','assets','redirects'] LOOP
    EXECUTE format('CREATE TRIGGER catalog_guard BEFORE INSERT OR UPDATE OR DELETE OR TRUNCATE
      ON public.%I FOR EACH STATEMENT EXECUTE FUNCTION reader_pilot.require_fence()',relation);
    EXECUTE format('ALTER TABLE public.%I ENABLE ALWAYS TRIGGER catalog_guard',relation);
  END LOOP;
END $$;
COMMIT;
