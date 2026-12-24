import { loginSession } from "@/lib/auth/login-session";
import { headers } from "next/headers";
import type { Metadata } from "next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import { Providers } from "@/components/providers";
import { ThemeScript } from "@/components/theme/theme-script";
import { secureAuth } from "@/lib/auth/secure-auth";
import { readPublicSiteTheme } from "@/lib/env";
import { PUBLIC_AUTHOR_PROFILE } from "@/modules/public/author-profile";
import { SITE_INTRODUCTION, SITE_NAME } from "@/modules/public/editorial-taxonomy";

export const metadata: Metadata = {
  metadataBase: new URL(PUBLIC_AUTHOR_PROFILE.website),
  title: SITE_NAME,
  description: SITE_INTRODUCTION,
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const request = await headers();
  const nonce = request.get("x-csp-nonce") ?? undefined;
  // The proxy adds a nonce on admin, account and authentication routes. A public
  // request with no credentials cannot have an existing session to hydrate.
  const anonymous = process.env.READER_LAZY_ADMIN === "true" && !nonce &&
    !request.has("cookie") && !request.has("authorization") && !request.has("next-action");
  const initialSession = nonce && request.get("x-login-document") === "1"
    ? await loginSession(request.get("cookie"))
    : anonymous ? null : undefined;
  const defaultPublicTheme = readPublicSiteTheme();

  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <ThemeScript defaultPublicTheme={defaultPublicTheme} nonce={nonce} />
        <Providers initialSession={initialSession} uiConfig={secureAuth.uiConfig} defaultPublicTheme={defaultPublicTheme}>
          {children}
        </Providers>
        <SpeedInsights />
      </body>
    </html>
  );
}
