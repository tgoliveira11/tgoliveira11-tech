# Storage strategy

Use the local filesystem for development or a server with persistent storage. Use a private Vercel Blob store on Vercel or another serverless host.

## Uploads and delivery

Admin uploads use `POST /api/admin/posts/[id]/assets`. The service validates image type, extension, and size, writes the file to the configured provider, and registers its metadata. Storage keys have the form `posts/{postId}/{uuid}-{safeFilename}`. Concurrent uploads of files with the same name use distinct keys.

New assets store an application URL such as `/api/assets/posts/{postId}/{uuid}-photo.png` in the existing `assets.publicUrl` column. That URL works in the admin editor, Markdown, covers, and published articles. The route looks up the associated post and serves bytes to anonymous requests only when the post is published and its publication date has arrived. Authorized admins can preview assets before publication. Responses are marked `private, no-store` and managed images bypass Next.js image optimization so requests retain their authorization checks. Unpublishing or deleting a post closes subsequent access through the route. Previously downloaded copies can remain with their recipients.

| Setting | Local | Vercel Blob |
|---|---|---|
| `UPLOAD_PROVIDER` | `local` | `vercel-blob` |
| Upload location | `UPLOAD_LOCAL_DIR`, default `./storage/uploads` | Dedicated private Blob store |
| OIDC | — | `BLOB_PRIVATE_STORE_ID` with Vercel Function request OIDC |
| Token fallback | — | `BLOB_PRIVATE_READ_WRITE_TOKEN` |
| Metadata provider | `local` | `vercel-blob-private` |

Keep local storage outside `public/` and any directory served directly by a web server. Keep the Blob token server-side. New uploads always use the application route regardless of the legacy `UPLOAD_PUBLIC_BASE_URL` setting. Missing or incompatible private Blob credentials cause the upload to fail. The app requests private access for each Blob upload and read.

## Local development and persistent hosts

```env
UPLOAD_PROVIDER=local
UPLOAD_LOCAL_DIR=./storage/uploads
UPLOAD_MAX_FILE_SIZE_BYTES=5242880
```

1. Run `npm run dev` and sign in as an admin.
2. Upload an image to a draft. The binary should appear under `storage/uploads/posts/{postId}/` and render in the authorized admin preview.
3. Check the application URL in a separate browser session. It should return HTTP 404 before publication and render after publication.
4. Delete the asset and verify its file is removed. Use a persistent volume for any VPS deployment that needs to retain uploads across restarts.

## Vercel Blob

```env
UPLOAD_PROVIDER=vercel-blob
BLOB_PRIVATE_STORE_ID=<private-store-id>
UPLOAD_MAX_FILE_SIZE_BYTES=5242880
```

The provider uses `@vercel/blob` with `access: "private"` on uploads. The application reads private objects by their pathname using server-side credentials and streams the bytes through the delivery route. Published legacy objects keep their stored direct URLs. On Vercel, runtime local files may disappear during a redeploy or be unavailable to other instances.

## Rollout for existing sites

1. Provision and connect a **private** Blob store in each applicable environment. Set `BLOB_PRIVATE_STORE_ID` with runtime OIDC enabled, or set `BLOB_PRIVATE_READ_WRITE_TOKEN` for the private store. Keep the existing public store and its separate `BLOB_STORE_ID` or `BLOB_READ_WRITE_TOKEN` if the admin must delete legacy public blobs.
2. Deploy the application after the private store is available. New uploads reuse the existing `assets` columns. There is no schema migration.
3. In a disposable environment, upload to a draft and confirm the same URL works in an authorized admin session and returns HTTP 404 anonymously. Publish the article and confirm the URL returns the image anonymously. Unpublish and recheck the anonymous response. Verify a previously published legacy image still resolves.
4. Review existing assets and source Markdown for direct URLs to old public Blob objects or externally hosted images. Existing direct public URLs keep working independently of post status. To restrict one, copy or re-upload the file to private storage, update affected asset records and Markdown references, verify delivery, then remove the old public object when it is safe to break any old references. Copies and earlier cache entries may persist. Keep the old local storage directory available for registered legacy local assets.

If application rollback is necessary after private uploads begin, keep the private store and asset records intact. Older builds cannot deliver new managed Blob URLs. Restore a compatible build to recover those references. Keep uploads disabled during any rollback to a build that used public storage.

## Operations

Deleting a managed asset removes the binary using its original provider, clears the post’s cover and social image references if applicable, and removes the asset record. The record stays available for a retry if provider credentials are missing or binary deletion fails. Markdown links survive a deletion and should be updated in the editor. Back up the `assets` table and the object store or local upload directory together. Keep uploaded files and storage credentials out of Git. Verify both storage and metadata if normally visible files return HTTP 404.

See the [deployment guide](deployment-vercel-neon.md) and [environment variables](ENVIRONMENT_VARIABLES.md).

## Responsive article images

REQUIRE_OPTIMIZED_IMAGES, RESPONSIVE_MEDIA_ENABLED and READER_CACHE_ENABLED default to true. See [automatic optimization, publication checks, public delivery and rollback](image-delivery.md) and [transfer reporting](media-report.md).
