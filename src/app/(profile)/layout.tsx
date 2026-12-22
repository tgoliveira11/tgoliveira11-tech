import "../(public)/editorial.css";
import type { ReactNode } from "react";
import { PublicPageFrame } from "@/components/public/public-page-frame";
import { getProfileConfig } from "@/modules/public/profile-config";
import { buildSiteMetadata } from "@/modules/public/seo";

export async function generateMetadata() {
  return buildSiteMetadata(await getProfileConfig());
}

export default async function PublicGroupLayout({ children }: { children: ReactNode }) {
  return <PublicPageFrame config={await getProfileConfig()}>{children}</PublicPageFrame>;
}
