import { absentRedirect } from "@/modules/redirects/redirect-index";
import { notFound, permanentRedirect } from "next/navigation";
import { getLegacyPostRedirectPath } from "@/lib/legacy-post-redirect";
import { normalizeUrlPath } from "@/lib/paths";
import * as redirectsRepo from "@/modules/redirects/redirects.repository";

type PageProps = {
  params: Promise<{ legacyPath: string[] }>;
};

export default async function LegacyRedirectPage({ params }: PageProps) {
  const { legacyPath } = await params;
  // Secrets, repository metadata and WordPress internals never belong to the legacy blog.
  if (legacyPath.some(segment => /^(\.env(?:\..*)?|\.git|wp-includes|wp-admin)$/i.test(segment))) notFound();
  const sourcePath = normalizeUrlPath(`/${legacyPath.join("/")}`);
  const staticRedirect = getLegacyPostRedirectPath(sourcePath);
  if (staticRedirect) {
    permanentRedirect(staticRedirect);
  }

  if (await absentRedirect(sourcePath)) notFound();
  const redirect = await redirectsRepo.findRedirectBySourcePath(sourcePath);

  if (!redirect) {
    notFound();
  }

  permanentRedirect(redirect.targetPath);
}
