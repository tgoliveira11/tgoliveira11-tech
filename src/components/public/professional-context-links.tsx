import Link from "next/link";
import { PROFESSIONAL_PAGES, professionalContextLinks } from "@/modules/public/professional-profile";

export function ProfessionalContextLinks({
  categorySlug,
  postSlug,
}: {
  categorySlug?: string | null;
  postSlug?: string | null;
}) {
  const links = professionalContextLinks({ categorySlug, postSlug });

  return (
    <nav aria-label="Related professional profile" className="mt-8 border-t border-[var(--border)] pt-6">
      <h2 className="text-lg font-semibold tracking-tight">Related professional context</h2>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="text-[var(--primary)] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
              data-analytics-event={link.href === PROFESSIONAL_PAGES.recruiters.path ? "recruiter_cta_click" : "professional_nav_click"}
              data-analytics-component="article_professional_context"
            >
              {link.label}
            </Link>
            {link.note ? <span className="ml-2 text-sm text-[var(--muted)]">{link.note}</span> : null}
          </li>
        ))}
      </ul>
    </nav>
  );
}
