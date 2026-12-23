import Link from "next/link";
import { booking, consultingIntro, services, serviceCatalog, type Service } from "@/modules/public/consulting";
import { CANONICAL_ORIGIN as origin } from "@/modules/public/site-origin";
import { PUBLIC_AUTHOR_PROFILE } from "@/modules/public/author-profile";
import { stringifyJsonLd } from "@/modules/public/seo";
import { PublicPageHero } from "./public-page-hero";
import { ConsultingLink } from "./consulting-link";

export function consultingMetadata(service?: Service) {
  const title = service?.title ?? "Independent engineering consulting";
  const description = service?.summary ?? consultingIntro;
  const url = origin + "/consulting" + (service ? "/" + service.slug : "");
  return { title, description, alternates: { canonical: url }, openGraph: { title, description, url } };
}

function Contact() {
  return <div className="editorial-actions">
    <a className="editorial-button editorial-button-primary" href={PUBLIC_AUTHOR_PROFILE.linkedIn}
      target="_blank" rel="noopener noreferrer" data-analytics-event="project_discussion_click" data-analytics-component="consulting">
      Discuss a project on LinkedIn <span aria-hidden>↗</span></a>
    <a className="editorial-text-link" href={booking} target="_blank" rel="noopener noreferrer"
      data-analytics-event="consulting_booking_click" data-analytics-component="consulting">
      Schedule an introduction <span aria-hidden>↗</span></a>
  </div>;
}

export function Consulting({ service }: { service?: Service }) {
  const catalog = serviceCatalog();
  const schema = service ? catalog.itemListElement.find(item => item.itemOffered.name === service.title)?.itemOffered : catalog;
  const crumbs = [["Home", origin], ["Consulting", origin + "/consulting"]];
  if (service) crumbs.push([service.title, origin + "/consulting/" + service.slug]);
  return <div className="space-y-8">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: stringifyJsonLd({
      "@context": "https://schema.org", "@graph": [schema, {
        "@type": "BreadcrumbList", itemListElement: crumbs.map(([name, item], index) =>
          ({ "@type": "ListItem", name, item, position: index + 1 })),
      }],
    }) }} />
    {service && <ConsultingLink>All consulting services</ConsultingLink>}
    <PublicPageHero title={service?.title ?? "Independent engineering consulting"} description={service?.summary ?? consultingIntro} />
    {service ? <>
      <div className="grid gap-6 md:grid-cols-2">
        <section className="space-y-3">
          <h2 className="text-xl font-semibold">{service.question}</h2>
          <p className="leading-relaxed">{service.approach}</p>
        </section>
        <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
          <h2 className="text-xl font-semibold">What you receive</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 marker:text-[var(--primary)]">
            {service.deliverables.map(item => <li key={item}>{item}</li>)}
          </ul>
        </section>
      </div>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Related work</h2>
        <p className="max-w-[78ch] leading-relaxed">{service.example}</p>
        <div className="flex flex-wrap gap-x-5">
          {service.work.map(([label, href]) => <Link key={href} href={href} prefetch={false} className="editorial-text-link"
            data-analytics-event="service_evidence_click" data-analytics-component="consulting">{label} →</Link>)}
        </div>
      </section>
    </> : <>
      <Contact />
      <section aria-label="Consulting services" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {services.map(item => <article key={item.slug} className="flex min-w-0 flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
          <h2 className="text-lg font-semibold">{item.title}</h2>
          <p className="grow text-[var(--muted)]">{item.summary}</p>
          <ConsultingLink service={item.slug}>Explore this service</ConsultingLink>
        </article>)}
      </section>
    </>}
    <section className="space-y-3 border-t border-[var(--border)] pt-6">
      <h2 className="text-xl font-semibold">{service ? "Start a conversation" : "How we start"}</h2>
      <p className="max-w-[74ch]">{service?.brief ?? "Share your goal, the constraints and your timeline. We can start with a focused review or define a small first delivery with clear acceptance criteria."}</p>
      {service ? <Contact /> : <ConsultingLink service="software-architecture">Explore a technical review</ConsultingLink>}
    </section>
  </div>;
}
