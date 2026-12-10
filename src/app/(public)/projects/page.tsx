import { getProfessionalPageMetadata, ProfessionalPage } from "@/components/public/professional-page";

export function generateMetadata() {
  return getProfessionalPageMetadata("projects");
}

export default function Page() {
  return <ProfessionalPage page="projects" />;
}
