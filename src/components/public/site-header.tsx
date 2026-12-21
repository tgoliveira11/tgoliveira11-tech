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
      <div className="editorial-header-grid mx-auto max-w-6xl px-4 sm:px-6">
        <Link prefetch={process.env.READER_LINK_PREFETCH === "off" ? false : undefined} href="/" className="editorial-brand min-w-0" aria-label={siteTitle}>
          <span aria-hidden="true">TO</span>
          <strong className={showAdminLink ? "hidden sm:block" : undefined}>{siteTitle}</strong>
        </Link>
        <SiteNav deferProfile={process.env.READER_PROFILE_PREFETCH === "off"} onDemand={process.env.READER_LINK_PREFETCH === "off"}>
          {showAdminLink ? <AdminConvenienceLink /> : null}
          <ThemeToggle compact />
        </SiteNav>
      </div>
    </header>
  );
}
