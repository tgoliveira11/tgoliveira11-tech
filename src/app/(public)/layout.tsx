import "./editorial.css";
import type { ReactNode } from "react";
import { PublicPageFrame } from "@/components/public/public-page-frame";
import { getBlogConfig } from "@/modules/public/blog-config";
import { buildSiteMetadata } from "@/modules/public/seo";

export async function generateMetadata() {
  return buildSiteMetadata(await getBlogConfig());
}

export default async function PublicGroupLayout({ children }: { children: ReactNode }) {
  return <PublicPageFrame config={await getBlogConfig()}>{children}</PublicPageFrame>;
}
