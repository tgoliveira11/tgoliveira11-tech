import Link from "next/link";
import type { BlogConfig } from "@/modules/public/blog-config";
import { getPublicSiteTitle } from "@/modules/public/public-site-config";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { AdminConvenienceLink } from "./admin-convenience-link";
import { SiteNav } from "./site-nav";

export function SiteHeader({
  config,
  showAdminLink = false,
}: {
  config: BlogConfig;
  showAdminLink?: boolean;
}) {
  const siteTitle = getPublicSiteTitle(config);

  return (
    <header className="editorial-header sticky top-0 z-20 border-b print:hidden">
      <div className="mx-auto w-full max-w-6xl px-4 py-2.5 sm:px-6">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3">
          <Link
            href="/"
            className="editorial-brand min-w-0" aria-label={siteTitle}
          >
            <span aria-hidden="true">TO</span>
            <strong className={showAdminLink ? "hidden sm:block" : undefined}>{siteTitle}</strong>
          </Link>

          <div className="flex min-w-0 items-center justify-end gap-2">
            <div className="mr-28 flex shrink-0 items-center gap-1 lg:hidden">
              <ThemeToggle compact />
              {showAdminLink ? <AdminConvenienceLink /> : null}
            </div>
            <div className="min-w-0">
              <SiteNav />
            </div>
            <div className="hidden shrink-0 items-center gap-2 lg:flex">
              {showAdminLink ? <AdminConvenienceLink /> : null}
              <ThemeToggle compact />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
