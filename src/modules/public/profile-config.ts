import { cache } from "react";
import { readEnv } from "@/lib/env";
import { getBlogConfig, resolveBlogConfig } from "./blog-config";
import { readSharedSettings } from "./settings-revision";

// Only use the external projection where it can eliminate the entire SQL
// dependency. Editorial pages already require a live publication check.
export const getProfileConfig = cache(async () => {
  const namespace = readEnv("READER_SETTINGS_NAMESPACE");
  if (namespace && readEnv("READER_EDITORIAL_SETTINGS") !== "true") {
    const fields = await readSharedSettings(namespace);
    if (fields) return resolveBlogConfig(fields);
  }
  return getBlogConfig();
});
