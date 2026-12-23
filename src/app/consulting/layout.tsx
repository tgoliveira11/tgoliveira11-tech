import "../(public)/editorial.css";
import { cache, type ReactNode } from "react";
import { readEnv } from "@/lib/env";
import { readSharedSettings } from "@/modules/public/settings-revision";
import { resolveBlogConfig } from "@/modules/public/blog-config";
import { PublicLayout } from "@/components/public/public-layout";
import { PublicPageFrame } from "@/components/public/public-page-frame";

// These pages need no editorial content. Never fall back to SQL for a missing projection.
const configForConsulting = cache(async () => {
  const namespace = readEnv("READER_SETTINGS_NAMESPACE");
  const fields = namespace && readEnv("READER_EDITORIAL_SETTINGS") !== "true"
    ? await readSharedSettings(namespace) : null;
  return resolveBlogConfig(fields ?? new Map([["analyticsEnabled", "false"]]));
});

export default async function ConsultingLayout({ children }: { children: ReactNode }) {
  const config = await configForConsulting();
  return <PublicPageFrame config={config}><PublicLayout config={config}>{children}</PublicLayout></PublicPageFrame>;
}
