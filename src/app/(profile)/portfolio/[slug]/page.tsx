import { ConsultingLink } from "@/components/public/consulting-link";
import { groupPath, PUBLIC_PROJECT_GROUPS } from "@/modules/public/open-source-portfolio";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicLayout } from "@/components/public/public-layout";
import { Preview, ProjectLinks, ProjectNav } from "@/components/public/open-source-project";
import { getProfileConfig } from "@/modules/public/profile-config";
import { buildPublicPageMetadata } from "@/modules/public/seo";
import { OPEN_SOURCE_PROJECTS } from "@/modules/public/open-source-portfolio";
import { solution } from "@/modules/public/solution-notes";

type Props = { params: Promise<{ slug: string }> };

function findProject(slug: string) {
  return OPEN_SOURCE_PROJECTS.find(item => item.id === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props) {
  const project = findProject((await params).slug);
  return buildPublicPageMetadata(await getProfileConfig(), {
    title: project.name, description: project.description, canonicalPath: `/portfolio/${project.id}`,
  });
}

export default async function TechnicalDetails({ params }: Props) {
  const project = findProject((await params).slug);
  const info = solution(project);
  return (
    <PublicLayout config={await getProfileConfig()}>
      <article className="mx-auto max-w-4xl [overflow-wrap:anywhere] space-y-8">
        <nav aria-label="Breadcrumb"><Link href="/portfolio" className="editorial-text-link">Projects</Link> / <Link href={groupPath(project.group)} className="editorial-text-link">{PUBLIC_PROJECT_GROUPS[project.group]}</Link> / {project.name}</nav>
        <header className="space-y-4">
          <p className="editorial-kicker">{info.kind} · {info.maturity} · {project.license ?? "Public source · no license identified"}</p>
          <h1 className="section-title">{project.name}</h1>
          <p className="text-xl">{info.problem}</p>
          <p>{project.description}</p>
          <ProjectLinks project={project} surface="details" />
        </header>
        {info.preview && <figure className="space-y-2">
          <Preview project={project} />
          <figcaption className="text-sm text-[var(--muted)]">Public interface captured on {info.capturedOn ?? "December 20, 2026"}.</figcaption>
        </figure>}
        {info.highlights && (
          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">Inside the notebook</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              {info.highlights.map(({ title, text }) => (
                <div key={title} className="space-y-2 border-t border-[var(--border)] pt-4">
                  <h3 className="font-semibold">{title}</h3>
                  <p className="text-[var(--muted)]">{text}</p>
                </div>
              ))}
            </div>
          </section>
        )}
        <section className="space-y-3">
          <h2 className="text-2xl font-semibold">Architecture and trade-offs</h2>
          <p>{info.decision}</p>
          <p>{project.usage}</p>
        </section>
        <section className="space-y-3">
          <h2 className="text-2xl font-semibold">Verification and limitations</h2>
          <p>{info.check}</p>
          <p className="text-sm text-[var(--muted)]">Evidence from the public repository and documentation reviewed on {project.readmeReviewedOn}.</p>
        </section>
        {project.mcpServers?.map(server => (
          <section key={server.name} className="space-y-3">
            <h2 className="text-2xl font-semibold">{server.name}</h2>
            <p>{server.description} {server.policy}</p>
            <Link className="editorial-text-link" href={groupPath("mcp-servers")}>MCP guides and registry →</Link>
          </section>
        ))}
        {project.mcpServers?.length ? <ConsultingLink service="mcp-development">Build an MCP integration</ConsultingLink>
          : <ConsultingLink service="software-architecture">Discuss your architecture</ConsultingLink>}
        <ProjectNav />
      </article>
    </PublicLayout>
  );
}
