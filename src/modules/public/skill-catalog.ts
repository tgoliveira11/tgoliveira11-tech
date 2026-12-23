import { CASES } from "./case-studies";
import {
  formatYearMonth, skillContexts, OPEN_SOURCE_PROJECTS, PRACTICE_LABELS, PROFESSIONAL_EVIDENCE,
  PROFESSIONAL_EXPERIENCE, PROFESSIONAL_SKILL_GROUPS,
} from "./professional-profile";

export const skillCatalog = PROFESSIONAL_SKILL_GROUPS.map(group => ({
  id: group.id, name: group.name, summary: group.summary,
  items: group.items.map(item => {
    const projects = OPEN_SOURCE_PROJECTS.filter(p => item.evidenceIds.includes(p.evidenceId));
    const sources = PROFESSIONAL_EVIDENCE.filter(e => item.evidenceIds.includes(e.id));
    const labels: string[] = item.practice.map(mode => PRACTICE_LABELS[mode]);
    labels.push(...skillContexts(item));
    const links = [
      ...projects.map(p => ({ href: "/portfolio/" + p.id, label: p.name })),
      ...sources.flatMap(e => e.href && (e.kind === "product" || e.kind === "writing") ? [{ href: e.href, label: e.label }] : []),
      ...CASES.filter(c => item.projectIds.includes(c.id)).map(c => ({ href: "/projects/" + c.id, label: c.title })),
      ...PROFESSIONAL_EXPERIENCE.filter(r => item.experienceIds.includes(r.id)).map(r => ({ href: "/experience#" + r.id, label: r.organization })),
    ];
    const period = item.lastKnown;
    return {
      id: item.id, name: item.name, labels, links,
      dates: period ? formatYearMonth(period.start) + " – " + (period.end ? formatYearMonth(period.end) : "present") : "",
      keywords: item.aliases.map(a => a.value).join(" · "),
      description: item.aliases.map(a => a.meaning).join(" "),
    };
  }),
}));
