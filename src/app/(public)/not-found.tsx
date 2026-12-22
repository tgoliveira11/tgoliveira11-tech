import { PublicNotFound } from "@/components/public/public-not-found";
import { getBlogConfig } from "@/modules/public/blog-config";

export default async function NotFound() {
  return <PublicNotFound config={await getBlogConfig()} />;
}
