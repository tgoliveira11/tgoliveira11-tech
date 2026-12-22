-- Only for an isolated database owned by the fixture publisher.
BEGIN;
DO $$ BEGIN
  IF current_database() <> 'site_audit_smoke' THEN
    RAISE EXCEPTION 'Disposable fixture required';
  END IF;
END $$;
CREATE FUNCTION public.guard_reader_settings() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'Use the coordinated public settings writer';
END $$;
CREATE TRIGGER reader_settings_guard BEFORE INSERT OR UPDATE OR DELETE OR TRUNCATE
ON public.blog_settings FOR EACH STATEMENT EXECUTE FUNCTION public.guard_reader_settings();
ALTER TABLE public.blog_settings ENABLE ALWAYS TRIGGER reader_settings_guard;
CREATE TABLE public.reader_settings_binding (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  namespace uuid NOT NULL,
  object_url text NOT NULL,
  generation uuid NOT NULL
);
COMMIT;
