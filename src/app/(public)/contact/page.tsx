import { getProfessionalPageMetadata, ProfessionalPage } from "@/components/public/professional-page";

export function generateMetadata() {
  return getProfessionalPageMetadata("contact");
}

export default function Page() {
  return <ProfessionalPage page="contact" />;
}
