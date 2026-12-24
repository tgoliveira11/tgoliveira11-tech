import { NextResponse, type NextRequest } from "next/server";
import { createSecureAuthProxyHandler } from "@/lib/auth/secure-auth-proxy";
import { getLegacyPostRedirectPath } from "@/lib/legacy-post-redirect";

import { getContentSecurityPolicy } from "@/lib/security/http-security-headers";

const secureAuthProxy = createSecureAuthProxyHandler();

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const accountRoute = /^\/(?:admin|settings)(?:\/|$)/.test(pathname);
  const authRoute = /^\/(?:login|register|forgot-password|check-email|verify-email|reset-password)(?:\/|$)/.test(pathname);
  if (accountRoute || authRoute) {
    if (authRoute && secureAuthProxy) {
      const authResponse = await secureAuthProxy(request);
      if (!authResponse.headers.has("x-middleware-next")) return authResponse;
    }
    const nonce = crypto.randomUUID();
    const policy = getContentSecurityPolicy(nonce);
    const headers = new Headers(request.headers);
    headers.set("Content-Security-Policy", policy);
    headers.set("x-csp-nonce", nonce);
    headers.set("x-login-document", pathname === "/login" || pathname === "/login/2fa" ? "1" : "0");
    const response = NextResponse.next({ request: { headers } });
    response.headers.set("Content-Security-Policy", policy);
    return response;
  }

  const legacyTarget = getLegacyPostRedirectPath(request.nextUrl.pathname);
  if (legacyTarget) {
    const url = request.nextUrl.clone();
    url.pathname = legacyTarget;
    return NextResponse.redirect(url, 308);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/settings/:path*",
    "/:slug(\\d{4}-\\d{2}-\\d{2}-[a-zA-Z0-9-]+)",
    "/:slug(\\d{4}-\\d{2}-\\d{2}-[a-zA-Z0-9-]+)/",
    "/login",
    "/register",
    "/forgot-password",
    "/login/complete",
    "/login/2fa",
    "/check-email",
    "/verify-email",
    "/reset-password",
  ],
};
