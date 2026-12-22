import { getVercelOidcTokenSync } from "@vercel/oidc";

export function privateCredentials() {
  const storeId = process.env.BLOB_PRIVATE_STORE_ID;
  if (storeId && process.env.VERCEL) return { storeId, oidcToken: getVercelOidcTokenSync() };
  const token = process.env.BLOB_PRIVATE_READ_WRITE_TOKEN;
  if (!token) throw new Error("Private settings store unavailable");
  return { token };
}
