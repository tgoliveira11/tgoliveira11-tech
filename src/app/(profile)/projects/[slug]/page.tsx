import { notFound } from "next/navigation";
import { PublicLayout } from "@/components/public/public-layout";
import { CaseDetail } from "@/components/public/case-detail";
import { getProfileConfig } from "@/modules/public/profile-config";
import { CASES } from "@/modules/public/case-studies";
import { buildPublicPageMetadata } from "@/modules/public/seo";

type Props = { params: Promise<{ slug: string }> };

async function getCase({ params }: Props) {
  const { slug } = await params;
  const item = CASES.find(study => study.id === slug);
  if (!item) notFound();
  return item;
}

export async function generateMetadata(props: Props) {
  const item = await getCase(props);
  return buildPublicPageMetadata(await getProfileConfig(), {
    title: item.title + " | " + item.company,
    description: item.summary,
    canonicalPath: "/projects/" + item.id,
  });
}

export default async function Page(props: Props) {
  const item = await getCase(props);
  return (
    <PublicLayout config={await getProfileConfig()}>
      <CaseDetail item={item} />
    </PublicLayout>
  );
}
