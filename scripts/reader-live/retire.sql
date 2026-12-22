-- Migration owner only. Drain readers and writers and fence both objects first.
BEGIN;
SET LOCAL lock_timeout='3s';
DO $$ DECLARE relation text;
BEGIN
  IF EXISTS (SELECT FROM reader_pilot.catalog WHERE enforced) THEN
    RAISE EXCEPTION 'Disarm only after draining all deployments and restoring live SQL';
  END IF;
  FOREACH relation IN ARRAY ARRAY['posts','post_tags','tags','categories','assets','blog_settings'] LOOP
    EXECUTE format('DROP TRIGGER catalog_guard ON public.%I',relation);
  END LOOP;
END $$;
DROP TRIGGER IF EXISTS catalog_guard ON public.redirects;
DROP FUNCTION reader_pilot.require_fence();
DROP TABLE reader_pilot.catalog;
DROP SCHEMA reader_pilot;
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM site_runtime,site_publisher;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM site_runtime;
REVOKE USAGE ON SCHEMA public FROM site_runtime,site_publisher;
DROP ROLE site_runtime,site_publisher;
COMMIT;
