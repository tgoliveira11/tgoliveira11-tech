import Link from "next/link";
import { PROFESSIONAL_PROJECTS } from "@/modules/public/professional-profile";

const selectedWork = [
  { project: PROFESSIONAL_PROJECTS[0], focus: "Enterprise AI", title: "Agentic systems at TELUS Digital",
    summary: "Lead a distributed organization delivering conversational AI, from architecture to production readiness." },
  { project: PROFESSIONAL_PROJECTS[1], focus: "Cloud architecture", title: "Multi-cloud delivery for GOL Airlines",
    summary: "Led architecture and technical delivery across cloud, data, integration, and security workstreams." },
  { project: PROFESSIONAL_PROJECTS[3], focus: "Product engineering", title: "B2B mobility at TecleTaxi",
    summary: "Co-founded and helped commercialize a mobility and payments platform, from roadmap to operations." },
];

export function SelectedWork() {
  return (
    <section className="editorial-section" aria-labelledby="selected-work-heading">
      <div className="editorial-section-heading">
        <h2 id="selected-work-heading" className="editorial-display">Selected work</h2>
        <Link className="editorial-text-link" href="/projects"
          data-analytics-event="professional_nav_click" data-analytics-component="home_hero">
          All case studies <span aria-hidden="true">→</span>
        </Link>
      </div>
      <ul className="editorial-work-grid">
        {selectedWork.map(({ project, focus, title, summary }) => (
          <li key={project.id}>
            <Link className="editorial-work-card" href={`/projects#${project.id}`}
              data-analytics-event="professional_nav_click" data-analytics-component="home_hero">
              <span className="editorial-kicker">{focus}</span>
              <h3>{title}</h3>
              <p>{summary}</p>
              <span className="editorial-work-arrow" aria-hidden="true">→</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
