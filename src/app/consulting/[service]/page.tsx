import { notFound } from "next/navigation";
import { Consulting, consultingMetadata } from "@/components/public/consulting";
import { services } from "@/modules/public/consulting";

type Props = { params: Promise<{ service: string }> };

async function resolve({ params }: Props) {
  const { service } = await params;
  return services.find(item => item.slug === service) ?? notFound();
}

export async function generateMetadata(props: Props) {
  return consultingMetadata(await resolve(props));
}

export default async function Page(props: Props) {
  return <Consulting service={await resolve(props)} />;
}
