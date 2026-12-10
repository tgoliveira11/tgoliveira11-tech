import { PROFESSIONAL_PROFILE } from "@/modules/public/professional-profile";

/** Repo-local transactional email brand for tgoliveira11-tech. */
export const EMAIL_BRAND = {
  siteName: "Thiago Goulart de Oliveira",
  tagline: PROFESSIONAL_PROFILE.headline,
  githubUrl: PROFESSIONAL_PROFILE.profiles.github,
  linkedInUrl: PROFESSIONAL_PROFILE.profiles.linkedIn,
  colors: {
    pageBackground: "#f3f5f8",
    cardBackground: "#ffffff",
    heading: "#111827",
    body: "#374151",
    muted: "#6b7280",
    accent: "#1e3a5f",
    buttonBackground: "#1e3a5f",
    buttonText: "#ffffff",
    border: "#e5e7eb",
    footer: "#6b7280",
  },
  securityNote:
    "If you did not request this, you can safely ignore this email or review your account security.",
  transactionalFooter:
    "This email was sent because an action was requested on your account.",
} as const;
