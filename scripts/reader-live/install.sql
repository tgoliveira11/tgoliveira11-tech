-- Run once as the migration owner inside the operator transaction.
-- Login credentials and the two immutable object bindings are supplied separately.
CREATE ROLE site_runtime NOLOGIN NOINHERIT;
CREATE ROLE site_publisher NOLOGIN NOINHERIT;
CREATE SCHEMA reader_pilot;
REVOKE ALL ON SCHEMA reader_pilot FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO site_runtime,site_publisher;
GRANT USAGE ON SCHEMA reader_pilot TO site_publisher;
GRANT SELECT,INSERT,UPDATE,DELETE ON ALL TABLES IN SCHEMA public TO site_runtime;
GRANT USAGE,SELECT ON ALL SEQUENCES IN SCHEMA public TO site_runtime;
REVOKE INSERT,UPDATE,DELETE ON posts,assets,post_tags,tags,categories,blog_settings FROM site_runtime;
GRANT SELECT,INSERT,UPDATE,DELETE ON posts,assets,post_tags,tags,categories,article_mcp_reviews,article_mcp_image_parts,post_revisions TO site_publisher;
-- PostgreSQL requires an update privilege for row-level share locks.
GRANT SELECT(id,email,role,status),UPDATE(updated_at) ON users TO site_publisher;
GRANT SELECT(id,created_by,scopes,expires_at,revoked_at),UPDATE(last_used_at) ON api_keys TO site_publisher;
CREATE TABLE reader_pilot.catalog (
  singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton),
  binding text NOT NULL, generation uuid NOT NULL, writer xid8,
  settings_binding text NOT NULL, settings_writer xid8, enforced boolean NOT NULL DEFAULT false
);
GRANT SELECT ON reader_pilot.catalog TO site_publisher;
GRANT UPDATE(generation,writer) ON reader_pilot.catalog TO site_publisher;

CREATE FUNCTION reader_pilot.require_fence() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
BEGIN
  IF NOT EXISTS (
    SELECT FROM reader_pilot.catalog
    WHERE NOT enforced OR
      CASE WHEN TG_TABLE_NAME='blog_settings' THEN settings_writer ELSE writer END = pg_current_xact_id()
  ) THEN
    RAISE EXCEPTION 'Coordinated publisher required';
  END IF;
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION reader_pilot.require_fence() FROM PUBLIC;
DO $$ DECLARE relation text;
BEGIN
  FOREACH relation IN ARRAY ARRAY['posts','post_tags','tags','categories','assets','blog_settings'] LOOP
    EXECUTE format('CREATE TRIGGER catalog_guard BEFORE INSERT OR UPDATE OR DELETE OR TRUNCATE
      ON public.%I FOR EACH STATEMENT EXECUTE FUNCTION reader_pilot.require_fence()',relation);
    EXECUTE format('ALTER TABLE public.%I ENABLE ALWAYS TRIGGER catalog_guard',relation);
  END LOOP;
END $$;
