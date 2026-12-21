import { headers } from "next/headers";
import type { ReactNode } from "react";
import { hasAuthenticatedSession } from "@/modules/admin/authorization";
import { PUBLIC_CONTENT_MAX_WIDTH_CLASS } from "./public-layout-constants";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import type { BlogConfig } from "@/modules/public/blog-config";

export async function PublicLayout({
  config,
  children,
}: {
  config: BlogConfig;
  children: ReactNode;
}) {
  const request = process.env.READER_LAZY_ADMIN === "true" ? await headers() : null;
  const showAdminLink = !request || request.has("cookie") || request.has("authorization")
    ? await hasAuthenticatedSession()
    : false;

  return (
    <div className="public-site flex min-h-screen flex-col">
      <a href="#main-content" className="public-skip-link sr-only focus:not-sr-only print:hidden">
        Skip to main content
      </a>
      <SiteHeader config={config} showAdminLink={showAdminLink} />
      <main id="main-content" tabIndex={-1} className={`public-main mx-auto min-w-0 w-full ${PUBLIC_CONTENT_MAX_WIDTH_CLASS} flex-1 px-4 py-8 sm:px-6 sm:py-10`}>
        {children}
      </main>
      <SiteFooter config={config} />
    </div>
  );
}
