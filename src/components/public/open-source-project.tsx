import Link from "next/link";
import { publicPostPath } from "@/modules/posts/slug";
import { OPEN_SOURCE_PROJECTS, type OpenSourceProject } from "@/modules/public/open-source-portfolio";

type Surface = "home" | "portfolio" | "article";

export function ProjectLinks({ project, surface }: { project: OpenSourceProject; surface: Surface }) {
  const portfolio = surface === "portfolio";
  const articles = surface === "article" ? [] : project.articles ?? [];
  const links = [
    { url: project.website, label: `Explore ${project.name}` },
    { url: !portfolio || project.website ? project.url : undefined, label: "GitHub" },
    { url: portfolio ? project.documentation : undefined, label: "Documentation" },
  ].filter((link) => link.url);
  const publisher = surface === "home" && project.publisher;
  if (!publisher && !links.length && !articles.length) return null;

  return (
    <div className="flex flex-wrap items-center gap-x-5">
      {links.map(({ url, label }) => (
        <a key={label} href={url} className="editorial-text-link"
          data-analytics-event={portfolio && url === project.url ? "github_cta_click" : "project_link_click"}
          data-analytics-component="open_source" data-project-id={project.id}>
          {label}<span aria-hidden="true">↗</span>
        </a>
      ))}
      {publisher && <PublisherLink guide={publisher.guide} />}
      {articles.map(({ slug, title }) => (
        <Link key={slug} href={publicPostPath(slug)} className="editorial-text-link"
          data-analytics-event="project_link_click" data-analytics-component="open_source" data-project-id={project.id}>
          {portfolio || articles.length > 1 ? title : "Read the engineering article"}<span aria-hidden="true">→</span>
        </Link>
      ))}
      {surface === "article" && <PortfolioLink group={project.group} />}
    </div>
  );
}

export function PublisherLink({ guide }: { guide: string }) {
  return (
    <Link href={guide} className="editorial-text-link"
      data-analytics-event="publisher_guide_click" data-analytics-component="open_source">
      Publisher MCP guide<span aria-hidden="true">→</span>
    </Link>
  );
}

function PortfolioLink({ group }: { group: OpenSourceProject["group"] }) {
  // Let the browser resolve the fragment once, independently of prefetched router state.
  return (
    <a className="editorial-text-link" href={`/open-source#${group}`}
      data-analytics-event="professional_nav_click" data-analytics-component="open_source">
      View all projects <span aria-hidden="true">→</span>
    </a>
  );
}

export function FeaturedOpenSource() {
  const featured = OPEN_SOURCE_PROJECTS.filter((item) => item.featured);
  if (!featured.length) return null;
  return (
    <section className="editorial-section" aria-labelledby="featured-source-heading">
      <div className="editorial-section-heading">
        <h2 id="featured-source-heading" className="editorial-display">Open source</h2>
        <PortfolioLink group={featured[0].group} />
      </div>
      <div className="grid gap-4">
        {featured.map((project) => (
          <div key={project.id} className="editorial-source-card">
            <div>
              <p className="editorial-kicker flex flex-wrap gap-x-1">
                {[project.group === "mcp-servers" && "MCP server", project.topic, project.license]
                  .filter(Boolean).map((label, index) => (
                    <span className="inline-block" key={index}>{index > 0 && " · "}{label}</span>
                  ))}
              </p>
              <h3>{project.name}</h3>
            </div>
            <div>
              <p className="editorial-muted">{project.description}</p>
              <ProjectLinks project={project} surface="home" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function RelatedProjects({ slug }: { slug: string }) {
  return OPEN_SOURCE_PROJECTS.filter((project) => project.articles?.some((article) => article.slug === slug))
    .map((project) => (
      <aside key={project.id} className="mt-10 space-y-2 rounded-lg border border-[var(--border)] bg-[var(--card)] p-5">
        <p className="editorial-kicker">Related open-source project</p>
        <h2 className="text-xl font-semibold">{project.name}</h2>
        <p>{project.description}</p>
        <ProjectLinks project={project} surface="article" />
      </aside>
    ));
}
