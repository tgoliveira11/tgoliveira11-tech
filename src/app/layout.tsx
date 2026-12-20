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
  const nonce = (await headers()).get("x-csp-nonce") ?? undefined;
  const defaultPublicTheme = readPublicSiteTheme();

  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <ThemeScript defaultPublicTheme={defaultPublicTheme} nonce={nonce} />
        <Providers uiConfig={secureAuth.uiConfig} defaultPublicTheme={defaultPublicTheme}>
          {children}
        </Providers>
        <SpeedInsights />
      </body>
    </html>
  );
}
