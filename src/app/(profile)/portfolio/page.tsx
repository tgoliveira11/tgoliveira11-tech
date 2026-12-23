import { ConsultingLink } from "@/components/public/consulting-link";
import { PublicPageHero } from "@/components/public/public-page-hero";
import { PublicPageShell } from "@/components/public/public-page-shell";
import { PublicLayout } from "@/components/public/public-layout";
import { ProjectNav, SolutionCatalog } from "@/components/public/open-source-project";
import { getProfileConfig } from "@/modules/public/profile-config";
import { buildPublicPageMetadata } from "@/modules/public/seo";


export async function generateMetadata() {
  return buildPublicPageMetadata(await getProfileConfig(), {
    title: "Projects", description: "Products, open source and application prototypes by Thiago Goulart de Oliveira.", canonicalPath: "/portfolio",
  });
}

export default async function Portfolio() {
  return (
    <PublicLayout config={await getProfileConfig()}>
      <PublicPageShell>
        <PublicPageHero title="Projects" description="Explore MCP servers, platforms, applications and developer tools. Browse by product or find projects with open-source licenses." />
        <ProjectNav current="/portfolio" />
        <SolutionCatalog scope="all" />
        <ConsultingLink>Discuss a similar project</ConsultingLink>
      </PublicPageShell>
    </PublicLayout>
  );
}
