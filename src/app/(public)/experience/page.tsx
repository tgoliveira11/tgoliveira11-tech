import { getProfessionalPageMetadata, ProfessionalPage } from "@/components/public/professional-page";

export function generateMetadata() {
  return getProfessionalPageMetadata("experience");
}

export default function Page() {
  return <ProfessionalPage page="experience" />;
}
