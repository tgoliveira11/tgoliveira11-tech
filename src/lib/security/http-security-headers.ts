export type SecurityHeader = {
  key: string;
  value: string;
};

/** Safe default HTTP security headers for public + auth surfaces. */
export function getSecurityHeaders(options?: { includeHsts?: boolean }): SecurityHeader[] {
  const includeHsts =
    options?.includeHsts ?? process.env.NODE_ENV === "production";

  const headers: SecurityHeader[] = [
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
    },
    { key: "X-Frame-Options", value: "SAMEORIGIN" },
    {
      key: "X-DNS-Prefetch-Control",
      value: "on",
    },
  ];

  if (includeHsts) {
    headers.push({
      key: "Strict-Transport-Security",
      value: "max-age=63072000; includeSubDomains",
    });
  }

  return headers;
}

/** Public pages retain cached HTML. Administrative pages use a per-request nonce. */
export function getContentSecurityPolicy(nonce?: string): string {
  const scripts = nonce
    ? `'self' 'nonce-${nonce}' 'strict-dynamic'`
    : "'self' 'unsafe-inline' https://www.googletagmanager.com";

  return [
    "default-src 'self'",
    `script-src ${scripts}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' https: data: blob:",
    "font-src 'self' data:",
    "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://vitals.vercel-insights.com https://challenges.cloudflare.com",
    "frame-src https://challenges.cloudflare.com",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}
