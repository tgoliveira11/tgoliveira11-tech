import { getProfessionalPageMetadata, ProfessionalPage } from "@/components/public/professional-page";

export function generateMetadata() {
  return getProfessionalPageMetadata("openSource");
}

export default function Page() {
  return <ProfessionalPage page="openSource" />;
}
