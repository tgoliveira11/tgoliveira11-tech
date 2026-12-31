import { parsePublicHttpUrl } from "@/modules/public/site-origin";

const hosts = ["chatgpt.com", "chat.openai.com", "perplexity.ai", "claude.ai", "gemini.google.com",
  "copilot.microsoft.com", "google.com", "google.com.br", "bing.com", "linkedin.com", "github.com",
  "outpost.tgoliveira11.tech", "postforge.tgoliveira11.tech", "selahkeep.com", "zerocost.tgoliveira11.tech"];
const sources = [...hosts, "linkedin", "github", "outpost", "postforge", "selahkeep", "zerocost", "liqsense"];
const allowed = new Set([...sources, "other", "direct", "internal"]);
const key = "portfolio.entry.v1";
const lifetime = 30 * 60_000;

declare global {
  interface Window { portfolioEntry?: { channel: string; time: number } }
}

export function referralChannel(previous: string) {
  if (!previous) return "direct";
  const url = parsePublicHttpUrl(previous);
  if (url?.origin === window.location.origin) return "internal";
  return hosts.find(host => url?.hostname === host || url?.hostname.endsWith("." + host)) ?? "other";
}

// Tab-local attribution is independent of GA's session model. Never persist URLs or query text.
export function recordEntry(previous: string, landing: boolean, params: Pick<URLSearchParams, "get">) {
  const referral = referralChannel(previous);
  const external = landing && referral !== "internal";
  const source = external ? params.get("utm_source")?.toLowerCase() : undefined;
  const medium = params.get("utm_medium");
  const name = params.get("utm_campaign");
  const campaign_source = source && sources.includes(source) ? source : undefined;
  const time = Date.now();
  let channel = campaign_source ?? referral;
  if (!campaign_source && (!external || !previous)) {
    let entry = window.portfolioEntry;
    try {
      entry ??= JSON.parse(window.sessionStorage.getItem(key) ?? "null");
    } catch { /* Storage can be blocked. */ }
    if (entry && allowed.has(entry.channel) && Number.isFinite(entry.time)
        && time >= entry.time && time - entry.time < lifetime) channel = entry.channel;
  }
  window.portfolioEntry = { channel, time };
  try {
    window.sessionStorage.setItem(key, JSON.stringify(window.portfolioEntry));
  } catch { /* Use memory during SPA navigation. */ }
  return campaign_source ? {
    campaign_source,
    ...(medium && ["social", "referral", "organic"].includes(medium) && { campaign_medium: medium }),
    ...(name && ["consulting", "portfolio", "services"].includes(name) && { campaign_name: name }),
  } : {};
}
