import type { CheerioAPI } from "cheerio";
import { normalizeProductionPublicUrl } from "./site-origin";

/** Apply the site's navigation policy to sanitized HTML, including cached articles. */
export function protectExternalLinks($: CheerioAPI, baseUrl: string) {
  const base = new URL(baseUrl);
  let changed = false;
  $("a[href]").each((_, element) => {
    const link = $(element);
    const url = URL.parse(link.attr("href")!, base);
    if (!url || !["http:", "https:"].includes(url.protocol)) return;
    if (new URL(normalizeProductionPublicUrl(url.href)).origin === base.origin) return;

    const tokens = (link.attr("rel") ?? "").toLowerCase().split(/\s+/)
      .filter(token => token && token !== "opener");
    const rel = [...new Set([...tokens, "noopener", "noreferrer"])].join(" ");
    if (link.attr("target") !== "_blank" || link.attr("rel") !== rel) {
      link.attr({ target: "_blank", rel });
      changed = true;
    }
  });
  return changed;
}
