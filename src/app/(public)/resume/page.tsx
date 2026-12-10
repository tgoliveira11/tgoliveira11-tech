import { getProfessionalPageMetadata, ProfessionalPage } from "@/components/public/professional-page";

export function generateMetadata() {
  return getProfessionalPageMetadata("resume");
}

export default function Page() {
  return <ProfessionalPage page="resume" />;
}
