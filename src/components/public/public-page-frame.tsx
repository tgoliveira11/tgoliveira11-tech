import type { ReactNode } from "react";
import type { BlogConfig } from "@/modules/public/blog-config";
import { GoogleAnalytics } from "@/components/public/google-analytics";
import { GOOGLE_ANALYTICS_MEASUREMENT_ID } from "@/modules/public/google-analytics";
import { buildWebsiteJsonLd, stringifyJsonLd } from "@/modules/public/seo";

export function PublicPageFrame({ config, children }: { config: BlogConfig; children: ReactNode }) {
  const jsonLd = buildWebsiteJsonLd(config);

  return (
    <>
      <GoogleAnalytics
        measurementId={GOOGLE_ANALYTICS_MEASUREMENT_ID}
        enabled={config.analyticsEnabled}
      />
      {children}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: stringifyJsonLd(jsonLd) }}
      />
    </>
  );
}
