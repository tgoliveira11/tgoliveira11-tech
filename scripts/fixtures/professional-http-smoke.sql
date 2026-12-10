-- Run only on the empty PostgreSQL database created for CI.
BEGIN;

INSERT INTO blog_settings (key, value) VALUES
  ('baseUrl', 'https://tgoliveira11.tech'),
  ('analyticsEnabled', 'false');

INSERT INTO users (id, email, auth_provider)
VALUES ('00000000-0000-4000-8000-000000000001', 'smoke@example.test', 'credentials');

INSERT INTO categories (id, name, slug)
VALUES ('00000000-0000-4000-8000-000000000002', 'AI Engineering', 'ai-engineering');

INSERT INTO tags (id, name, slug)
VALUES ('00000000-0000-4000-8000-000000000003', 'audit-smoke', 'audit-smoke');

INSERT INTO posts (title, slug, excerpt, content_markdown, status, category_id, published_at, created_by, updated_by)
SELECT title, slug, 'Observability for engineering teams.', 'Observability helps teams investigate issues.',
  'published', '00000000-0000-4000-8000-000000000002', published_at,
  '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001'
FROM (VALUES
  ('Audit smoke one', '2025-01-01-audit-smoke-one', '2025-01-01T00:00:00Z'::timestamptz),
  ('Audit smoke two', '2025-01-02-audit-smoke-two', '2025-01-02T00:00:00Z'::timestamptz),
  ('Audit smoke three', '2025-01-03-audit-smoke-three', '2025-01-03T00:00:00Z'::timestamptz)
) AS seeds(title, slug, published_at);

INSERT INTO post_tags (post_id, tag_id)
SELECT id, '00000000-0000-4000-8000-000000000003' FROM posts;

COMMIT;
