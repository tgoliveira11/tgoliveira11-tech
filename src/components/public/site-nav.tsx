"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useRef } from "react";

const projects = [
  { href: "/portfolio", label: "All projects" },
  { href: "/products", label: "Products" },
  { href: "/open-source", label: "Open Source" },
];

export function SiteNav({ children }: { children?: ReactNode }) {
  const pathname = usePathname();
  const inProjects = projects.some(({ href }) => pathname === href || pathname.startsWith(href + "/"));
  const menu = useRef<HTMLDetailsElement>(null);

  function close() {
    if (menu.current) menu.current.open = false;
  }

  function link(href: string, label: string) {
    return <Link href={href} aria-current={pathname === href ? "page" : pathname.startsWith(href + "/") ? "location" : undefined}
      data-analytics-event="professional_nav_click" data-analytics-component="site_nav"
      onClick={close}>{label}</Link>;
  }

  return (
    <>
      <nav aria-label="Main navigation" className="editorial-nav" onKeyDown={event => {
        if (event.key === "Escape" && menu.current?.open) {
          close();
          menu.current.querySelector("summary")?.focus();
        }
      }}>
        <ul className="editorial-nav-list">
          <li>{link("/experience", "Experience")}</li>
          <li>{link("/projects", "Case Studies")}</li>
          <li className="editorial-nav-more">
            <details data-current={inProjects || undefined} ref={menu} onBlur={event => {
              if (!event.currentTarget.contains(event.relatedTarget)) close();
            }}>
              <summary>Projects <span aria-hidden="true">⌄</span></summary>
              <ul className="editorial-nav-dropdown">
                {projects.map(({ href, label }) => <li key={href}>{link(href, label)}</li>)}
              </ul>
            </details>
          </li>
          <li>{link("/blog", "Insights")}</li>
          <li><Link href="/search" aria-label="Search" onClick={close}>
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="10" cy="10" r="7" /><path d="M15 15L22 22" />
            </svg>
          </Link></li>
        </ul>
      </nav>
      <div className="editorial-header-actions">
        {children}
        <Link href="/recruiters" className="editorial-nav-cta"
          aria-current={pathname === "/recruiters" ? "page" : undefined} onClick={close}
          data-analytics-event="recruiter_cta_click" data-analytics-component="site_nav">
          For Recruiters
        </Link>
      </div>
    </>
  );
}
