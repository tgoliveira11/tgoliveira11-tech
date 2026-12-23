import { ConsultingLink } from "@/components/public/consulting-link";
import { PublicPageHero } from "@/components/public/public-page-hero";
import { PublicPageShell } from "@/components/public/public-page-shell";
import { PublicLayout } from "@/components/public/public-layout";
import { ProjectNav, SolutionCatalog } from "@/components/public/open-source-project";
import { getProfileConfig } from "@/modules/public/profile-config";
import { buildPublicPageMetadata } from "@/modules/public/seo";

export async function generateMetadata() {
  return buildPublicPageMetadata(await getProfileConfig(), {
    title: "Products", description: "Explore LiqSense for DeFi risk and liquidity analysis, PostForge for publishing, Outpost for transactional email and SelahKeep for private journaling and Kanban boards.", canonicalPath: "/products",
  });
}

export default async function Products() {
  return (
    <PublicLayout config={await getProfileConfig()}>
      <PublicPageShell>
        <PublicPageHero title="Products" description="Try the public experiences and explore the engineering decisions behind each product." />
        <ProjectNav current="/products" />
        <SolutionCatalog scope="products" />
        <ConsultingLink service="custom-software-development">Plan a product or MVP</ConsultingLink>
      </PublicPageShell>
    </PublicLayout>
  );
}
