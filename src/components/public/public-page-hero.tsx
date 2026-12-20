import type { ReactNode } from "react";

export function PublicPageHero({
  title,
  description,
  eyebrow,
  children,
}: {
  title: string;
  description?: string;
  eyebrow?: string;
  children?: ReactNode;
}) {
  return (
    <header className="public-page-hero space-y-2">
      {eyebrow ? (
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-[var(--primary)]">
          {eyebrow}
        </p>
      ) : null}
      <h1 className="section-title">{title}</h1>
      {description ? (
        <p className="max-w-[85ch] text-base leading-relaxed text-[var(--muted)]">{description}</p>
      ) : null}
      {children ? <div className="mt-6 max-w-2xl">{children}</div> : null}
    </header>
  );
}
