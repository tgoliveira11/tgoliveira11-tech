import { getProfessionalPageMetadata, ProfessionalPage } from "@/components/public/professional-page";

export function generateMetadata() {
  return getProfessionalPageMetadata("recruiters");
}

export default function Page() {
  return <ProfessionalPage page="recruiters" />;
}
