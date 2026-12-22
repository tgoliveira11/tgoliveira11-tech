import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicLayout } from "@/components/public/public-layout";
import { PublicPageHero } from "@/components/public/public-page-hero";
import { PublicPageShell } from "@/components/public/public-page-shell";
import { ProjectNav, SolutionCatalog } from "@/components/public/open-source-project";
import { getProfileConfig } from "@/modules/public/profile-config";
import { groupPath, projectGroups, PUBLIC_PROJECT_GROUPS } from "@/modules/public/open-source-portfolio";
import { buildPublicPageMetadata } from "@/modules/public/seo";

type Props = { params: Promise<{ group: string }> };
const descriptions = {
  "mcp-servers": "Connect agents to cloud quota estimates, editorial workflows and transactional email.",
  foundations: "Explore reusable services and libraries for publishing, email, identity and encryption.",
  applications: "See how applications and prototypes put architecture decisions into practice.",
  tools: "Explore developer utilities and reusable components.",
};

async function category({ params }: Props) {
  const { group } = await params;
  return projectGroups.find(id => id === group) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const id = await category(props);
  return buildPublicPageMetadata(await getProfileConfig(), {
    title: PUBLIC_PROJECT_GROUPS[id], description: descriptions[id], canonicalPath: groupPath(id),
  });
}

export default async function Category(props: Props) {
  const id = await category(props);
  return <PublicLayout config={await getProfileConfig()}>
    <PublicPageShell>
      <Link href={`/portfolio#${id}`} className="editorial-text-link">← Projects</Link>
      <PublicPageHero title={PUBLIC_PROJECT_GROUPS[id]} description={descriptions[id]} />
      <ProjectNav current={groupPath(id)} />
      <SolutionCatalog key={id} scope="all" group={id} />
    </PublicPageShell>
  </PublicLayout>;
}
