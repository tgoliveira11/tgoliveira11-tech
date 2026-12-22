-- Run inside one owner transaction after deploying guard-aware writers.
DO $guard$
BEGIN
  PERFORM set_config('lock_timeout','3s',true);
  PERFORM pg_advisory_xact_lock(13744683);
  IF NOT EXISTS (SELECT FROM reader_pilot.catalog WHERE singleton AND enforced)
     OR NOT EXISTS (SELECT FROM pg_trigger WHERE tgrelid='public.posts'::regclass
       AND tgname='catalog_guard' AND tgenabled='A'
       AND tgfoid='reader_pilot.require_fence()'::regprocedure) THEN
    RAISE EXCEPTION 'Active publication fence required';
  END IF;
  LOCK TABLE public.redirects IN SHARE ROW EXCLUSIVE MODE;
  CREATE TRIGGER catalog_guard BEFORE INSERT OR UPDATE OR DELETE OR TRUNCATE
    ON public.redirects FOR EACH STATEMENT EXECUTE FUNCTION reader_pilot.require_fence();
  ALTER TABLE public.redirects ENABLE ALWAYS TRIGGER catalog_guard;
  GRANT SELECT,INSERT,DELETE ON public.redirects TO site_publisher;
  REVOKE INSERT,UPDATE,DELETE ON public.redirects FROM site_runtime;
END
$guard$;
