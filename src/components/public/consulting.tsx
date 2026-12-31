import Link from "next/link";
import { areas, consultingTitle, consultingIntro, services, serviceCatalog, type Service } from "@/modules/public/consulting";
import { CANONICAL_ORIGIN as origin } from "@/modules/public/site-origin";
import { PUBLIC_AUTHOR_PROFILE } from "@/modules/public/author-profile";
import { stringifyJsonLd } from "@/modules/public/seo";
import { PublicPageHero } from "./public-page-hero";
import { ConsultingLink } from "./consulting-link";

export function consultingMetadata(service?: Service) {
  const title = service?.title ?? "Independent technology consulting";
  const description = service?.summary ?? consultingIntro;
  const url = origin + "/consulting" + (service ? "/" + service.slug : "");
  return { title, description, alternates: { canonical: url }, openGraph: { title, description, url } };
}

function Contact() {
  return <div className="editorial-actions">
    <a className="editorial-button editorial-button-primary" href={PUBLIC_AUTHOR_PROFILE.linkedIn}
      target="_blank" rel="noopener noreferrer" data-analytics-event="project_discussion_click" data-analytics-component="consulting">
      Discuss a project on LinkedIn <span aria-hidden>↗</span></a>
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
    <PublicPageHero eyebrow={service ? areas[service.area] : "Consulting"} title={service?.title ?? consultingTitle} description={service?.summary ?? consultingIntro} />
    {service ? <>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">When to hire me</h2>
        <p className="max-w-[78ch] leading-relaxed">{service.fit}</p>
      </section>
      <div className="grid gap-6 md:grid-cols-2">
        <section className="space-y-3">
          <h2 className="text-xl font-semibold">{service.question}</h2>
          <p className="leading-relaxed">{service.approach}</p>
          <h3 className="font-semibold">First step</h3>
          <p>{service.firstStep}</p>
        </section>
        <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
          <h2 className="text-xl font-semibold">What you receive</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 marker:text-[var(--primary)]">
            {service.deliverables.map(item => <li key={item}>{item}</li>)}
          </ul>
          <h3 className="mt-5 font-semibold">What success looks like</h3>
          <p className="mt-2">{service.success}</p>
        </section>
      </div>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Related work</h2>
        <p className="max-w-[78ch] leading-relaxed">{service.example}</p>
        <div className="flex flex-wrap gap-x-5">
          {service.slug === "legacy-modernization" && <ConsultingLink service="cloud-migration">Plan a phased cloud migration</ConsultingLink>}
          {service.slug === "fractional-cto" && <ConsultingLink service="delivery-recovery">Recover a delayed delivery</ConsultingLink>}
          {service.slug === "mcp-development" && <ConsultingLink service="ai-agent-integration">Integrate an agent into your workflow</ConsultingLink>}
          {service.work.map(([label, href]) => <Link key={href} href={href} prefetch={false} className="editorial-text-link"
            data-analytics-event="service_evidence_click" data-analytics-component="consulting">{label} →</Link>)}
        </div>
      </section>
    </> : <>
      <Contact />
      <nav aria-label="Jump to a consulting area" className="flex flex-col items-start lg:hidden">
        {Object.entries(areas).map(([id, label]) =>
          <a key={id} className="editorial-text-link min-h-11" href={"#" + id}>{label} ↓</a>)}
      </nav>
      <div id="services" className="grid gap-6 lg:grid-cols-3">
        {Object.entries(areas).map(([id, label]) => (
          <section key={id} id={id} aria-labelledby={id + "-title"}
            className="min-w-0 scroll-mt-52 rounded-xl border border-[var(--border)] bg-[var(--card)] px-5">
            <h2 id={id + "-title"} className="py-5 text-xl font-semibold tracking-tight lg:min-h-24">{label}</h2>
            {services.filter(item => item.area === id).map(item => (
              <article key={item.slug} className="space-y-2 border-t border-[var(--border)] py-4">
                <h3 className="font-semibold">
                  <ConsultingLink service={item.slug}>{item.title}</ConsultingLink>
                </h3>
                <p className="text-sm leading-relaxed text-[var(--muted)]">{item.summary}</p>
              </article>
            ))}
          </section>
        ))}
      </div>
    </>}
    <section className="space-y-3 border-t border-[var(--border)] pt-6">
      <h2 className="text-xl font-semibold">{service ? "Start a conversation" : "How we start"}</h2>
      {service && <p><strong>Engagement options</strong> · {service.engagement}</p>}
      <p className="max-w-[74ch]">{service?.brief ?? "Share your goal, the constraints and your timeline. We can start with a focused review or define a small first delivery with clear acceptance criteria."}</p>
      {service ? <Contact /> : <ConsultingLink service="software-architecture">Explore a technical review</ConsultingLink>}
    </section>
  </div>;
}
