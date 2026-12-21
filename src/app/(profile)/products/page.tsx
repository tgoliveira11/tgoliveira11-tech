import { PublicPageHero } from "@/components/public/public-page-hero";
import { PublicPageShell } from "@/components/public/public-page-shell";
import { PublicLayout } from "@/components/public/public-layout";
import { ProjectNav, SolutionCatalog } from "@/components/public/open-source-project";
import { getProfileConfig } from "@/modules/public/profile-config";
import { buildPublicPageMetadata } from "@/modules/public/seo";

export async function generateMetadata() {
  return buildPublicPageMetadata(await getProfileConfig(), {
    title: "Products", description: "Explore PostForge, Outpost and SelahKeep, their design decisions and live demonstrations.", canonicalPath: "/products",
  });
}

export default async function Products() {
  return (
    <PublicLayout config={await getProfileConfig()}>
      <PublicPageShell>
        <PublicPageHero title="Products" description="Try the public experiences and explore the engineering decisions behind each product." />
        <ProjectNav current="/products" />
        <SolutionCatalog scope="products" />
      </PublicPageShell>
    </PublicLayout>
  );
}
