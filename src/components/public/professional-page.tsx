import { ProfessionalPageBody } from "@/components/public/professional-page-view";
import { PublicLayout } from "@/components/public/public-layout";
import { getProfileConfig } from "@/modules/public/profile-config";
import { PROFESSIONAL_PAGES, type ProfessionalPageKey } from "@/modules/public/professional-profile";
import { buildPublicPageMetadata } from "@/modules/public/seo";

export async function getProfessionalPageMetadata(page: ProfessionalPageKey) {
  const config = await getProfileConfig();
  const details = PROFESSIONAL_PAGES[page];

  return buildPublicPageMetadata(config, {
    title: details.label,
    description: details.description,
    canonicalPath: details.path,
  });
}

export async function ProfessionalPage({ page }: { page: ProfessionalPageKey }) {
  const config = await getProfileConfig();

  return (
    <PublicLayout config={config}>
      <ProfessionalPageBody page={page} baseUrl={config.baseUrl} />
    </PublicLayout>
  );
}
