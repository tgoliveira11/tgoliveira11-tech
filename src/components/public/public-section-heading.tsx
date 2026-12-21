import Link from "next/link";

export function PublicSectionHeading({
  id,
  title,
  description,
  action,
}: {
  id?: string;
  title: string;
  description?: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h2 id={id} className="break-words text-2xl font-semibold tracking-tight sm:text-3xl">
          {title}
        </h2>
        {description ? <p className="mt-2 max-w-2xl text-[var(--muted)]">{description}</p> : null}
      </div>
      {action ? (
        <Link
          prefetch={action.href === "/blog" && process.env.READER_SECONDARY_PREFETCH === "off" ? false : undefined}
          href={action.href}
          className="shrink-0 self-start text-sm font-medium text-[var(--primary)] hover:underline sm:self-auto"
        >
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}
