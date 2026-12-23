import { profilePrefetch } from "@/modules/public/profile-prefetch";
import Image from "next/image";
import { solution } from "@/modules/public/solution-notes";
import { groupPath, projectGroups, projectNavigation, PUBLIC_PROJECT_GROUPS, type ProjectGroup } from "@/modules/public/open-source-portfolio";
import { LiqSenseProduct, liqSenseProduct } from "./liqsense-product";
import { SolutionFilters, type CatalogItem } from "./solution-filters";
import Link from "next/link";
import { publicPostPath } from "@/modules/posts/slug";
import { MCP_SERVERS, OPEN_SOURCE_PROJECTS, registryUrl, type CardIllustration, type McpServer, type OpenSourceProject } from "@/modules/public/open-source-portfolio";

type Surface = "home" | "portfolio" | "article" | "details" | "products";

export function ProjectLinks({ project, surface }: { project: OpenSourceProject; surface: Surface }) {
  const portfolio = surface === "portfolio";
  const articles = surface === "article" ? [] : project.articles ?? [];
  const links = [
    { url: project.website && project.website + (project.demoFragment ?? ""), label: "Explore demo" },
    { url: project.url, label: "Source code" },
    { url: project.documentation, label: "Documentation" },
    { url: portfolio || surface === "details" ? project.reading?.url : undefined, label: project.reading?.title },
  ].filter((link) => link.url);
  const guides = surface === "home" && project.group !== "mcp-servers" ? project.mcpServers ?? [] : [];
  if (!guides.length && !links.length && !articles.length) return null;

  return (
    <div className="flex flex-wrap items-center gap-x-5">
      {!project.website && <span className="text-sm text-[var(--muted)]">No public demo available</span>}
      {surface !== "details" && <TechnicalLink project={project} />}
      {links.map(({ url, label }) => (
        <a target="_blank" rel="noopener noreferrer" key={label} href={url} className="editorial-text-link"
          data-analytics-event={portfolio && url === project.url ? "github_cta_click" : "project_link_click"}
          data-analytics-component="open_source" data-project-id={project.id}>
          {label}<span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
        </a>
      ))}
      {guides.map(server => <GuideLink key={server.name} project={project} server={server} />)}
      {articles.map(({ slug, title }) => (
        <Link key={slug} prefetch={process.env.READER_LINK_PREFETCH === "off" ? false : undefined} href={publicPostPath(slug)} className="editorial-text-link"
          data-analytics-event="project_link_click" data-analytics-component="open_source" data-project-id={project.id}>
          {portfolio || articles.length > 1 ? title : "Read the engineering article"}<span aria-hidden="true">→</span>
        </Link>
      ))}
      {surface === "article" && <PortfolioLink group={project.group} />}
    </div>
  );
}

function TechnicalLink({ project }: { project: OpenSourceProject }) {
  return <Link prefetch={profilePrefetch()} href={`/portfolio/${project.id}`} className="editorial-text-link"
    data-analytics-event="project_link_click" data-analytics-component="open_source" data-project-id={project.id}>
    Technical details<span aria-hidden="true">→</span>
  </Link>;
}

export function Illustration({ file, alt }: CardIllustration) {
  return <Image src={`/portfolio/${file}.svg`} alt={alt} unoptimized width={480} height={300}
    className="w-full rounded-md border border-[var(--border)]" />;
}

export function Preview({ project }: { project: OpenSourceProject }) {
  const { preview, illustrationAlt } = solution(project);
  if (illustrationAlt) return <Illustration file={project.id} alt={illustrationAlt} />;
  return preview ? <Image src={`/portfolio/${project.id}.webp`} unoptimized alt={preview} width={1280} height={800}
    className="w-full rounded-md border border-[var(--border)]" /> : null;
}

function GuideLink({ project, server, card = false }: { project: OpenSourceProject; server: McpServer; card?: boolean }) {
  const source = card ? "mcp_servers" : undefined;
  if (server.guide === "/mcp/postforge-publisher") {
    return (
      <Link prefetch={profilePrefetch()} href={server.guide} className="editorial-text-link"
        data-analytics-source={source} data-analytics-event="publisher_guide_click" data-analytics-component="open_source">
        {server.guideLabel}<span aria-hidden="true">→</span>
      </Link>
    );
  }
  return (
    <a target="_blank" rel="noopener noreferrer" data-analytics-source={source} href={server.guide} className="editorial-text-link"
      data-analytics-event="project_link_click" data-analytics-component="open_source" data-project-id={project.id}>
      {server.guideLabel}<span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

function McpReferences({ project, server }: { project: OpenSourceProject; server: McpServer }) {
  if (!server.registryName) return null;
  return (
    <div className="col-span-full grid min-w-0 grid-cols-1 justify-items-start border-t border-[var(--border)] pt-2 text-sm">
        <a target="_blank" rel="noopener noreferrer" href={registryUrl(server)} className="editorial-text-link max-w-full [overflow-wrap:normal]"
          aria-label={server.name + " on Official MCP Registry (opens in a new tab)"}
          data-analytics-source="mcp_servers" data-analytics-event="project_link_click" data-analytics-component="open_source" data-project-id={project.id}>
          Official MCP Registry<span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
        </a>
        {server.reference && (
          <a href={server.reference.url} target="_blank" rel="noopener noreferrer" className="editorial-text-link max-w-full [overflow-wrap:normal]"
            data-analytics-source="mcp_servers" data-analytics-event="project_link_click" data-analytics-component="open_source" data-project-id={project.id}>
            <span>
              {server.reference.scan && (
                <><span className="inline-block size-1.5 rounded-full bg-emerald-600" aria-hidden="true" /> Security {server.reference.scan.grade} · </>
              )}
              {server.reference.label}
              {server.reference.scan && <span className="whitespace-nowrap"> (v{server.reference.scan.version})</span>}
            </span>
            <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
    </div>
  );
}

function McpCard({ project, server, source }: { source: boolean; project: OpenSourceProject; server: McpServer }) {
  return (
    <>
      {server.illustration ? <Illustration {...server.illustration} /> : <Preview project={project} />}
          <div>
            <h3 className="text-lg font-semibold">{server.name}</h3>
            <p className="text-sm text-[var(--muted)]">{[project.license, server.transport, server.status ?? solution(project).maturity].filter(Boolean).join(" · ")}</p>
          </div>
          <p className="font-medium">{server.problem ?? solution(project).problem}</p>
          <p>{server.description}</p>
          <p className="text-sm text-[var(--muted)]">{server.policy}</p>
          <div className="mt-auto">
            <div className="flex flex-wrap gap-x-4">
              {project.website && <a target="_blank" rel="noopener noreferrer" href={project.website} className="editorial-text-link"
                data-analytics-source="mcp_servers" data-analytics-event="project_link_click" data-analytics-component="open_source"
                data-project-id={project.id}>
                Explore {project.name}<span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
              </a>}
              <TechnicalLink project={project} />
              <GuideLink card project={project} server={server} />
              {project.group === "mcp-servers" && <a target="_blank" rel="noopener noreferrer" href={project.url} className="editorial-text-link"
                data-analytics-source="mcp_servers" data-project-id={project.id} data-analytics-event={source ? "github_cta_click" : "project_link_click"} data-analytics-component="open_source">
                GitHub<span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
              </a>}
            </div>
            {project.articles?.map(({ slug, title }) => (
              <Link key={slug} prefetch={process.env.READER_LINK_PREFETCH === "off" ? false : undefined} href={publicPostPath(slug)} className="editorial-text-link"
                data-analytics-source="mcp_servers" data-analytics-event="project_link_click" data-analytics-component="open_source" data-project-id={project.id}>
                {title}<span aria-hidden="true">→</span>
              </Link>
            ))}
            {server.reading && <a target="_blank" rel="noopener noreferrer" href={server.reading.url} className="editorial-text-link"
              data-analytics-source="mcp_servers" data-analytics-event="project_link_click" data-analytics-component="open_source" data-project-id={project.id}>
              {server.reading.title}<span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
            </a>}
          </div>
          <McpReferences project={project} server={server} />
          <p className="text-xs text-[var(--muted)]">
            Reviewed <time dateTime={project.readmeReviewedOn}>{project.readmeReviewedOn}</time>
          </p>
    </>
  );
}

export function SolutionCatalog({ scope, group }: { group?: ProjectGroup; scope: "products" | "source" | "all" }) {
  const overview = scope === "all" && !group;
  const groups: ProjectGroup[] = scope === "source"
    ? [...projectGroups.filter(id => id !== "mcp-servers"), "mcp-servers"]
    : projectGroups;
  const sections = groups.filter(id => !group || group === id).map(id => {
    const name = PUBLIC_PROJECT_GROUPS[id];
    const items: CatalogItem[] = OPEN_SOURCE_PROJECTS.filter(project => {
      if (scope === "products") return id === "foundations" && solution(project).kind === "Product";
      return id !== "mcp-servers" && project.group === id && (scope === "all" || project.license);
    }).map(project => {
      const info = solution(project);
      return {
        id: project.id, repository: project.id, ...info, search: [project.name, project.description, ...(info.highlights ?? []).map(item => item.title + " " + item.text)].join(" "),
        content: overview ? <SummaryCard project={project} /> : <>
          <Preview project={project} />
          <div>
            <h3 className="text-lg font-semibold">{project.name}</h3>
            <p className="text-sm text-[var(--muted)]">{info.kind} · {info.maturity}</p>
          </div>
          <p className="font-medium">{info.problem}</p>
          <p>{project.description}</p>
          <p className="text-sm text-[var(--muted)]">{info.decision}</p>
          <div className="mt-auto">
            <ProjectLinks project={project} surface={scope === "source" ? "portfolio" : "products"} />
            <p className="text-xs text-[var(--muted)]">{project.license ?? "Public source · no license identified"}</p>
          </div>
        </>,
      };
    });
    if (scope === "products" && id === "foundations") {
      items.unshift({ ...liqSenseProduct, repository: liqSenseProduct.id, content: <LiqSenseProduct /> });
    }
    if (id === "mcp-servers" && scope !== "products") {
      for (const { project, server } of MCP_SERVERS) {
        if (scope === "source" && !project.license) continue;
        items.push({ ...solution(project), id: server.registryName ?? server.name, repository: project.id, kind: "MCP server",
          maturity: server.status ?? solution(project).maturity,
          search: [server.name, server.description, server.policy].join(" "),
          content: overview ? <SummaryCard project={project} server={server} /> :
            <McpCard source={scope === "source"} server={server} project={project} /> });
      }
    }
    return { id, href: groupPath(id), name: scope === "products" ? "Product catalogue" : name, items };
  });
  return <SolutionFilters sections={sections} overview={overview} category={!!group} />;
}

function SummaryCard({ project, server }: { project: OpenSourceProject; server?: McpServer }) {
  return <>
    {server?.illustration ? <Illustration {...server.illustration} /> : <Preview project={project} />}
    <div className="flex flex-1 flex-col gap-1">
      <h3 className="text-lg font-semibold">{server?.name ?? project.name}</h3>
      <p className="text-sm text-[var(--muted)]">{server?.transport ?? solution(project).kind} · {server?.status ?? solution(project).maturity}</p>
      <p className="text-sm">{server?.description ?? project.description}</p>
      <div className="mt-auto">{server ? <GuideLink card server={server} project={project} /> : <TechnicalLink project={project} />}</div>
    </div>
    {server && <McpReferences project={project} server={server} />}
  </>;
}

export function ProjectNav({ current }: { current?: string }) {
  return <nav aria-label="Project collections" className="section-links">
    {projectNavigation.map(({href, label}) =>
      <Link key={href} href={href} aria-current={current === href ? "page" : undefined}
        data-analytics-event="professional_nav_click" data-analytics-component="open_source">{label}</Link>)}
  </nav>;
}

export function PortfolioLink({ group }: { group: OpenSourceProject["group"] }) {
  // Let the browser resolve the fragment once, independently of prefetched router state.
  return (
    <a className="editorial-text-link" href={`/open-source#${group}`}
      data-analytics-event="professional_nav_click" data-analytics-component="open_source">
      Explore Open Source <span aria-hidden="true">→</span>
    </a>
  );
}

export function FeaturedOpenSource() {
  const featured = OPEN_SOURCE_PROJECTS.filter((item) => item.featured);
  if (!featured.length) return null;
  return (
    <section className="editorial-section" aria-labelledby="featured-source-heading">
      <div className="editorial-section-heading">
        <h2 id="featured-source-heading" className="editorial-display">Featured projects</h2>
        <nav aria-label="Explore projects" className="flex flex-wrap gap-x-4">
          <Link prefetch={profilePrefetch()} className="editorial-text-link" href="/portfolio" data-analytics-event="professional_nav_click"
            data-analytics-component="open_source">All projects →</Link>
          <Link prefetch={profilePrefetch()} className="editorial-text-link" href={groupPath("mcp-servers")} data-analytics-event="professional_nav_click"
            data-analytics-component="open_source">MCP Servers →</Link>
          <Link prefetch={profilePrefetch()} className="editorial-text-link" href="/products" data-analytics-event="professional_nav_click"
            data-analytics-component="open_source">Explore Products →</Link>
          <PortfolioLink group="mcp-servers" />
        </nav>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        {featured.map((project) => (
          <div key={project.id} className="flex min-w-0 flex-col gap-4 [overflow-wrap:anywhere] rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
            <Preview project={project} />
            <div>
              <p className="editorial-kicker flex flex-wrap gap-x-1">
                {[solution(project).kind, solution(project).maturity]
                  .filter(Boolean).map((label, index) => (
                    <span className="inline-block" key={index}>{index > 0 && " · "}{label}</span>
                  ))}
              </p>
              <h3 className="mt-2 text-xl font-semibold">{project.name}</h3>
            </div>
            <div>
              <p className="mb-2 font-medium">{solution(project).problem}</p>
              <p className="editorial-muted">{project.description}</p>
              <p className="my-2 text-sm editorial-muted">{solution(project).decision}</p>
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
