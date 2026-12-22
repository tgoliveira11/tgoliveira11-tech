-- Disposable CI database only. Roll back roles, DDL and mutations together.
BEGIN;
DO $$ BEGIN
  IF current_database() <> 'site_audit_smoke' THEN RAISE EXCEPTION 'Fixture only'; END IF;
END $$;
\i /tmp/reader-install.sql
INSERT INTO reader_pilot.catalog(binding,generation,settings_binding,enforced)
VALUES ('catalog',gen_random_uuid(),'settings',true);
\i /tmp/guard-redirects.sql
DO $$ BEGIN
  BEGIN
    DELETE FROM public.redirects WHERE false;
    RAISE EXCEPTION 'Raw redirect write accepted';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'Coordinated publisher required' THEN RAISE; END IF;
  END;
END $$;
SET LOCAL ROLE site_runtime;
DO $$ BEGIN
  BEGIN
    UPDATE posts SET title=title;
    RAISE EXCEPTION 'Raw runtime mutation accepted';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN
    ALTER TABLE posts DISABLE TRIGGER catalog_guard;
    RAISE EXCEPTION 'Runtime owns protected table';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
DO $$ BEGIN
  BEGIN
    DELETE FROM blog_settings WHERE false;
    RAISE EXCEPTION 'Unguarded settings mutation';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'Coordinated publisher required' THEN RAISE; END IF;
  END;
END $$;
SET LOCAL ROLE site_publisher;
UPDATE reader_pilot.catalog SET generation=gen_random_uuid(),writer=pg_current_xact_id() WHERE binding='catalog';
UPDATE posts SET title=title;
SELECT u.id,k.id,k.created_by,k.revoked_at,k.expires_at,k.scopes FROM users u JOIN api_keys k ON k.created_by=u.id WHERE false FOR SHARE;
DELETE FROM public.redirects WHERE false;
RESET ROLE;
\i /tmp/unguard-redirects.sql
SET LOCAL ROLE site_runtime;
DELETE FROM public.redirects WHERE false;
ROLLBACK;
