import { serviceCatalog } from "@/modules/public/consulting";

export function GET() {
  return Response.json(serviceCatalog(), { headers: { "Cache-Control": "public, max-age=300, s-maxage=3600" } });
}
