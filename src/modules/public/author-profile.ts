import { CURRENT_ROLE, PROFESSIONAL_PROFILE, PUBLIC_IDENTITY_FACTS } from "./professional-profile";

export type PublicProfileLink = {
  label: string;
  href: string;
};

/** Public author identity and profile links for the blog surface. */
export const PUBLIC_AUTHOR_PROFILE = {
  name: PROFESSIONAL_PROFILE.name,
  fullName: PROFESSIONAL_PROFILE.name,
  title: CURRENT_ROLE.title,
  location: `${PROFESSIONAL_PROFILE.location.city}, ${PROFESSIONAL_PROFILE.location.country}`,
  ...PROFESSIONAL_PROFILE.profiles,
} as const;

export type HomeHeroHighlight = {
  title: string;
  description: string;
};

export const HOME_HERO_CONTENT = {
  eyebrow: PROFESSIONAL_PROFILE.headline,
  title: PROFESSIONAL_PROFILE.name,
  roleLine: `${CURRENT_ROLE.title} at ${CURRENT_ROLE.organization}`,
  subtitle: PROFESSIONAL_PROFILE.summary,
  secondaryParagraph: CURRENT_ROLE.summary,
  facts: PUBLIC_IDENTITY_FACTS,
  highlights: [
    {
      title: "Enterprise AI Platforms",
      description:
        "Production AI systems, agentic workflows, evaluation, observability, governance, and reliability.",
    },
    {
      title: "Architecture & Cloud",
      description:
        "Software, solution, and system architecture across distributed systems, APIs, security, and cloud.",
    },
    {
      title: "Leadership & Strategy",
      description:
        "Engineering management, product engineering, platform strategy, and technology-led business outcomes.",
    },
  ] satisfies HomeHeroHighlight[],
} as const;

export const PUBLIC_PROFILE_LINKS: PublicProfileLink[] = [
  { label: "LinkedIn", href: PUBLIC_AUTHOR_PROFILE.linkedIn },
  { label: "GitHub", href: PUBLIC_AUTHOR_PROFILE.github },
];
