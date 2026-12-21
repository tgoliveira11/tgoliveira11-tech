import { invalidateReaderCache } from "@/modules/public/reader-cache";
import { revalidatePath } from "next/cache";
import { publicPostPath } from "@/modules/posts/slug";

export function revalidatePublicPaths(slug?: string) {
  invalidateReaderCache();
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/tags");
  revalidatePath("/categories");
  revalidatePath("/search");
  if (process.env.READER_PAGE_CACHE === "true" || process.env.READER_DOCUMENT_CACHE === "true") {
    revalidatePath("/about");
    revalidatePath("/robots.txt");
    revalidatePath("/blog/[slug]", "page");
    revalidatePath("/tags/[slug]", "page");
    revalidatePath("/categories/[slug]", "page");
    revalidatePath("/[...legacyPath]", "page");
  }
  revalidatePath("/rss.xml");
  revalidatePath("/llms.txt");
  revalidatePath("/llms-full.txt");
  revalidatePath("/sitemap.xml");

  if (slug) {
    revalidatePath(publicPostPath(slug));
  }
}
