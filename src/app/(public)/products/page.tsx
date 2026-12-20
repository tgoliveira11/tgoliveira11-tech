import { PublicLayout } from "@/components/public/public-layout";
import { ProjectNav, SolutionCatalog } from "@/components/public/open-source-project";
import { getBlogConfig } from "@/modules/public/blog-config";
import { buildPublicPageMetadata } from "@/modules/public/seo";

export async function generateMetadata() {
  return buildPublicPageMetadata(await getBlogConfig(), {
    title: "Products", description: "Explore PostForge, Outpost and SelahKeep, their design decisions and live demonstrations.", canonicalPath: "/products",
  });
}

export default async function Products() {
  return (
    <PublicLayout config={await getBlogConfig()}>
      <div className="space-y-6">
        <h1 className="editorial-display text-5xl">Products</h1>
        <p>Try the public experiences and explore the engineering decisions behind each product.</p>
        <ProjectNav />
        <SolutionCatalog scope="products" />
      </div>
    </PublicLayout>
  );
}
