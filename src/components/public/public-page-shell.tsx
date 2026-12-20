import type { ReactNode } from "react";

export function PublicPageShell({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`space-y-6 ${className}`.trim()}>{children}</div>;
}
