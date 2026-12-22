import { getVercelOidcTokenSync } from "@vercel/oidc";

export function privateCredentials() {
  if (process.env.READER_PRIVATE_READ_WRITE_TOKEN && process.env.VERCEL_ENV === "production") {
    return { token: process.env.READER_PRIVATE_READ_WRITE_TOKEN };
  }
  if (process.env.VERCEL && process.env.READER_SETTINGS_STORE === "private") {
    throw Error("Dedicated store required");
  }
  const storeId = process.env.BLOB_PRIVATE_STORE_ID;
  if (storeId && process.env.VERCEL) return { storeId, oidcToken: getVercelOidcTokenSync() };
  const token = process.env.BLOB_PRIVATE_READ_WRITE_TOKEN;
  if (!token) throw new Error("Private settings store unavailable");
  return { token };
}
