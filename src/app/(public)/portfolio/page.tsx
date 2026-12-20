import { PublicPageHero } from "@/components/public/public-page-hero";
import { PublicPageShell } from "@/components/public/public-page-shell";
import { PublicLayout } from "@/components/public/public-layout";
import { ProjectNav, SolutionCatalog } from "@/components/public/open-source-project";
import { getBlogConfig } from "@/modules/public/blog-config";
import { buildPublicPageMetadata } from "@/modules/public/seo";


export async function generateMetadata() {
  return buildPublicPageMetadata(await getBlogConfig(), {
    title: "Projects", description: "Products, open source and application prototypes by Thiago Goulart de Oliveira.", canonicalPath: "/portfolio",
  });
}

export default async function Portfolio() {
  return (
    <PublicLayout config={await getBlogConfig()}>
      <PublicPageShell>
        <PublicPageHero title="Projects" description="Explore MCP servers, platforms, applications and developer tools. Browse by product or find projects with open-source licenses." />
        <ProjectNav current="/portfolio" />
        <SolutionCatalog scope="all" />
      </PublicPageShell>
    </PublicLayout>
  );
}
