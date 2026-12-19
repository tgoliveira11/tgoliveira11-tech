import Link from "next/link";
import { publicPostPath } from "@/modules/posts/slug";
import { MCP_SERVERS, OPEN_SOURCE_PROJECTS, registryUrl, type McpServer, type OpenSourceProject } from "@/modules/public/open-source-portfolio";

type Surface = "home" | "portfolio" | "article";

export function ProjectLinks({ project, surface }: { project: OpenSourceProject; surface: Surface }) {
  const portfolio = surface === "portfolio";
  const articles = surface === "article" ? [] : project.articles ?? [];
  const links = [
    { url: project.website, label: `Explore ${project.name}` },
    { url: !portfolio || project.website ? project.url : undefined, label: "GitHub" },
    { url: portfolio ? project.documentation : undefined, label: "Documentation" },
    { url: portfolio ? project.reading?.url : undefined, label: project.reading?.title },
  ].filter((link) => link.url);
  const guides = surface === "home" && project.group !== "mcp-servers" ? project.mcpServers ?? [] : [];
  if (!guides.length && !links.length && !articles.length) return null;

  return (
    <div className="flex flex-wrap items-center gap-x-5">
      {links.map(({ url, label }) => (
        <a key={label} href={url} className="editorial-text-link"
          data-analytics-event={portfolio && url === project.url ? "github_cta_click" : "project_link_click"}
          data-analytics-component="open_source" data-project-id={project.id}>
          {label}<span aria-hidden="true">↗</span>
        </a>
      ))}
      {guides.map(server => <GuideLink key={server.registryName} project={project} server={server} />)}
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

function GuideLink({ project, server, card = false }: { project: OpenSourceProject; server: McpServer; card?: boolean }) {
  const source = card ? "mcp_servers" : undefined;
  if (server.guide === "/mcp/postforge-publisher") {
    return (
      <Link href={server.guide} className="editorial-text-link"
        data-analytics-source={source} data-analytics-event="publisher_guide_click" data-analytics-component="open_source">
        {server.guideLabel}<span aria-hidden="true">→</span>
      </Link>
    );
  }
  return (
    <a data-analytics-source={source} href={server.guide} className="editorial-text-link"
      data-analytics-event="project_link_click" data-analytics-component="open_source" data-project-id={project.id}>
      {server.guideLabel}<span aria-hidden="true">↗</span>
    </a>
  );
}

export function McpCards() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {MCP_SERVERS.map(({ project, server }) => (
        <li key={server.registryName} className="flex min-w-0 flex-col gap-3 rounded-lg border border-[var(--border)] bg-[var(--card)] p-5">
          <div>
            <h3 className="text-lg font-semibold">{server.name}</h3>
            <p className="text-sm text-[var(--muted)]">{[project.license, server.transport].filter(Boolean).join(" · ")}</p>
          </div>
          <p>{server.description}</p>
          <p className="text-sm text-[var(--muted)]">{server.policy}</p>
          <div className="mt-auto">
            <div className="flex flex-wrap gap-x-4">
              {project.website && <a href={project.website} className="editorial-text-link"
                data-analytics-source="mcp_servers" data-analytics-event="project_link_click" data-analytics-component="open_source"
                data-project-id={project.id}>
                Explore {project.name}<span aria-hidden="true">↗</span>
              </a>}
              <GuideLink card project={project} server={server} />
              <a href={registryUrl(server)} className="editorial-text-link"
                aria-label={server.name + " on MCP Registry"}
                data-analytics-source="mcp_servers" data-analytics-event="project_link_click" data-analytics-component="open_source" data-project-id={project.id}>
                MCP Registry<span aria-hidden="true">↗</span>
              </a>
              {project.group === "mcp-servers" && <a href={project.url} className="editorial-text-link"
                data-analytics-source="mcp_servers" data-analytics-event="github_cta_click" data-analytics-component="open_source">
                GitHub<span aria-hidden="true">↗</span>
              </a>}
            </div>
            {project.articles?.map(({ slug, title }) => (
              <Link key={slug} href={publicPostPath(slug)} className="editorial-text-link"
                data-analytics-source="mcp_servers" data-analytics-event="project_link_click" data-analytics-component="open_source" data-project-id={project.id}>
                {title}<span aria-hidden="true">→</span>
              </Link>
            ))}
            {server.reading && <a href={server.reading.url} className="editorial-text-link"
              data-analytics-source="mcp_servers" data-analytics-event="project_link_click" data-analytics-component="open_source" data-project-id={project.id}>
              {server.reading.title}<span aria-hidden="true">↗</span>
            </a>}
          </div>
          <p className="border-t border-[var(--border)] pt-3 text-xs text-[var(--muted)]">
            Reviewed <time dateTime={project.readmeReviewedOn}>{project.readmeReviewedOn}</time>
          </p>
        </li>
      ))}
    </ul>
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
