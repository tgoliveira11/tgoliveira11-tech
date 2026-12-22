-- Drain all workers and disable redirect index reads before reverting.
-- Retire the private redirect index before re-enabling after any rollback.
DO $rollback$
BEGIN
  PERFORM set_config('lock_timeout','3s',true);
  PERFORM pg_advisory_xact_lock(13744683);
  LOCK TABLE public.redirects IN SHARE ROW EXCLUSIVE MODE;
  DROP TRIGGER catalog_guard ON public.redirects;
  REVOKE SELECT,INSERT,DELETE ON public.redirects FROM site_publisher;
  GRANT INSERT,UPDATE,DELETE ON public.redirects TO site_runtime;
END
$rollback$;
