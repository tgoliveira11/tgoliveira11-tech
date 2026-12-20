import { PublicLayout } from "@/components/public/public-layout";
import { PortfolioLink, SolutionCatalog } from "@/components/public/open-source-project";
import { getBlogConfig } from "@/modules/public/blog-config";
import { buildPublicPageMetadata } from "@/modules/public/seo";
import Link from "next/link";

export async function generateMetadata() {
  return buildPublicPageMetadata(await getBlogConfig(), {
    title: "Projects", description: "Products, open source and application prototypes by Thiago Goulart de Oliveira.", canonicalPath: "/portfolio",
  });
}

export default async function Portfolio() {
  return (
    <PublicLayout config={await getBlogConfig()}>
      <div className="space-y-8">
        <h1 className="editorial-display text-5xl">Projects</h1>
        <div className="grid gap-4 md:grid-cols-2">
          {[
            ["/products", "Products", "Explore publishing, transactional mail and encrypted notes from the user's perspective."],
            ["/open-source", "Open Source", "Inspect reusable libraries, MCP servers, developer tools and contributions."],
          ].map(([href, name, summary]) => (
            <Link key={href} href={href} className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 hover:underline"
              data-analytics-event="professional_nav_click" data-analytics-component="open_source">
              <h2 className="editorial-display text-3xl">{name} →</h2>
              <p>{summary}</p>
            </Link>
          ))}
        </div>
        <p>Browse all projects below, including public prototypes without a confirmed open-source license.</p>
        <PortfolioLink group="mcp-servers" />
        <SolutionCatalog scope="all" />
      </div>
    </PublicLayout>
  );
}
