import Link from "next/link";
import type { Service } from "@/modules/public/consulting";

export function ConsultingLink({ service, children }: { service?: Service["slug"]; children: string }) {
  return <Link href={service ? "/consulting/" + service : "/consulting"} prefetch={false}
    data-analytics-event="professional_nav_click" data-analytics-component="consulting"
    className="editorial-text-link">{children} <span aria-hidden>→</span></Link>;
}
