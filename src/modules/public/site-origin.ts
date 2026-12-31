export const CANONICAL_ORIGIN = "https://www.tgoliveira11.tech";
export const APEX_HOST = "tgoliveira11.tech";

const CANONICAL_HOST = new URL(CANONICAL_ORIGIN).hostname;

export function parsePublicHttpUrl(input: string): URL | null {
  try {
    const url = new URL(input);
    if ((url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password) {
      return url;
    }
  } catch {
    // An invalid or relative URL cannot supply a public origin.
  }
  return null;
}

function isProductionHost(hostname: string): boolean {
  return hostname === APEX_HOST || hostname === CANONICAL_HOST;
}

export function normalizePublicSiteOrigin(input: string): string {
  const url = parsePublicHttpUrl(input);
  if (!url) {
    throw new Error("Public site base URL must be an absolute HTTP(S) URL.");
  }
  return isProductionHost(url.hostname) ? CANONICAL_ORIGIN : url.origin;
}

export function normalizeProductionPublicUrl(input: string): string {
  const url = parsePublicHttpUrl(input);
  if (url && isProductionHost(url.hostname)) {
    return `${CANONICAL_ORIGIN}${url.pathname}${url.search}${url.hash}`;
  }
  return input;
}

export function publicOrigin(...candidates: Array<string | null | undefined>) {
  for (const value of candidates) {
    if (value && parsePublicHttpUrl(value)) return normalizePublicSiteOrigin(value);
  }
  return CANONICAL_ORIGIN;
}
