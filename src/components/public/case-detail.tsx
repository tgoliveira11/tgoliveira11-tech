import { ConsultingLink } from "@/components/public/consulting-link";
import Link from "next/link";
import type { CASES } from "@/modules/public/case-studies";

const heading = "mb-3 text-2xl font-semibold tracking-tight";
const link = "text-[var(--primary)] underline underline-offset-4";

const consultingByCase = {
  "saas-modernization": ["legacy-modernization", "Plan a legacy migration"],
  "enterprise-ai": ["engineering-team-assessment", "Review your engineering team’s delivery process"],
  "gol-multi-cloud": ["cloud-migration", "Plan a cloud migration"],
  "gol-aircraft-maintenance": ["software-architecture", "Discuss an architecture review"],
  "b2b-mobility": ["fractional-cto", "Explore fractional CTO support"],
  frontpay: ["delivery-recovery", "Discuss a delivery recovery plan"],
} as const;

export function CaseDetail({ item }: { item: typeof CASES[number] }) {
  const [service, label] = consultingByCase[item.id];
  return (
    <article className="mx-auto max-w-3xl space-y-9 leading-7">
      <nav aria-label="Breadcrumb" className="text-sm">
        <Link className={link} prefetch={process.env.READER_SECONDARY_PREFETCH === "off" ? false : undefined} href="/">Home</Link> / <Link className={link} href="/projects">Case Studies</Link> / <span aria-current="page">{item.company}</span>
      </nav>
      <header className="space-y-3">
        <p className="editorial-kicker">{item.company} · {item.period}</p>
        <h1 className="section-title">{item.title}</h1>
        <p>{item.role}</p>
      </header>
      <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6">
        <h2 className={heading}>Executive Summary</h2>
        <p>{item.summary}</p>
      </section>
      <section><h2 className={heading}>Business Challenge</h2><p>{item.problem}</p></section>
      <section><h2 className={heading}>My Ownership &amp; Scope</h2><p>{item.scope}</p></section>
      <section>
        <h2 className={heading}>Solution Architecture</h2>
        <figure className="space-y-3">
          <ol className="flex flex-col items-stretch gap-2 sm:flex-row">
            {item.flow.map((label, index) => (
              <li key={label} className="flex flex-1 flex-col items-center gap-2 text-center sm:flex-row">
                {index > 0 && <span aria-hidden="true" className="rotate-90 text-[var(--primary)] sm:rotate-0">→</span>}
                <span className="grid w-full flex-1 place-items-center self-stretch rounded-lg border border-[var(--border)] bg-[var(--card)] p-4 font-medium">{label}</span>
              </li>
            ))}
          </ol>
          <figcaption className="text-sm text-[var(--muted)]">Conceptual flow based on the public account. Internal topology is omitted.</figcaption>
        </figure>
        <p className="mt-4">{item.technologies.join(" · ")}</p>
      </section>
      <section><h2 className={heading}>Key Decisions &amp; Trade-offs</h2><p>{item.decision}</p></section>
      <section><h2 className={heading}>Engineering Execution</h2><p>{item.approach}</p></section>
      <section><h2 className={heading}>Outcomes &amp; Business Impact</h2><p>{item.impact}</p></section>
      <section><h2 className={heading}>Lessons Learned</h2><p>{item.lesson}</p></section>
      <section>
        <h2 className={heading}>Related Resources</h2>
        <ul className="space-y-3">
          {item.writing && <li><Link className={link} href={item.writing.path}>{item.writing.label}</Link></li>}
          {item.id === "gol-aircraft-maintenance" && <li><Link className={link} prefetch={process.env.READER_LINK_PREFETCH === "off" ? false : undefined} href="/blog/aircraft-maintenance-data-platform">From Paper to Data</Link></li>}
          <li><Link className={link} href={item.experienceId ? "/experience#" + item.experienceId : "/experience"}>Explore professional experience</Link></li>
          <li><ConsultingLink service={service}>{label}</ConsultingLink></li>
        </ul>
      </section>
      <p className="text-sm text-[var(--muted)]">This first-person account omits confidential implementation details and unpublished metrics. Related writing provides context.</p>
      <Link className="editorial-text-link" href={"/projects#" + item.id}>← Back to case studies</Link>
    </article>
  );
}
