import { createHash } from "node:crypto";
import { buildPublicProfileDocument } from "./professional-profile";

export function serializePublicProfile(baseUrl: string): { body: string; etag: string } {
  const body = JSON.stringify(buildPublicProfileDocument(baseUrl));
  const etag = `"${createHash("sha256").update(body).digest("hex")}"`;
  return { body, etag };
}

export function profileJsonResponse(baseUrl: string, ifNoneMatch: string | null): {
  status: 200 | 304;
  body: string | null;
  headers: Record<string, string>;
} {
  const { body, etag } = serializePublicProfile(baseUrl);
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "public, max-age=300",
    ETag: etag,
  };

  if (ifNoneMatch === etag) {
    return { status: 304, body: null, headers };
  }

  return { status: 200, body, headers };
}
