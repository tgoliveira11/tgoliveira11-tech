"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useRef, useState } from "react";
import { EDITORIAL_CATEGORIES } from "@/modules/public/editorial-taxonomy";

const primaryLinks = [
  { href: "/projects", label: "Work" },
  { href: "/blog", label: "Writing" },
  { href: "/about", label: "About" },
] as const;
const profileLinks = [
  { href: "/experience", label: "Experience" },
  { href: "/skills", label: "Skills" },
  { href: "/resume", label: "Resume" },
  { href: "/open-source", label: "Open source" },
  { href: "/contact", label: "Contact" },
] as const;

export function SiteNav({ hideSearchLink = false }: { hideSearchLink?: boolean }) {
  const pathname = usePathname();
  const menuId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const more = useRef<HTMLDetailsElement>(null);

  function closeNavigation() {
    setIsOpen(false);
    if (more.current) more.current.open = false;
  }

  function isCurrent(href: string) {
    return pathname === href || (href === "/blog" && pathname.startsWith("/blog/"));
  }

  return (
    <nav aria-label="Main navigation" className="editorial-nav" onKeyDown={(event) => {
      if (event.key !== "Escape") return;
      if (more.current?.open) {
        more.current.open = false;
        more.current.querySelector("summary")?.focus();
      } else if (isOpen) {
        setIsOpen(false);
        menuToggle.current?.focus();
      }
    }}>
      <button type="button" ref={menuToggle} aria-controls={menuId} aria-expanded={isOpen}
        onClick={() => isOpen ? closeNavigation() : setIsOpen(true)}
        className="editorial-nav-toggle md:hidden">
        {isOpen ? "Close" : "Menu"} <span aria-hidden="true">{isOpen ? "×" : "☰"}</span>
      </button>
      <div id={menuId} className={`editorial-nav-panel absolute left-4 right-4 top-full ${isOpen ? "is-open" : ""}`}>
        <ul className="editorial-nav-list">
          {primaryLinks.map(({ href, label }) => (
            <li key={href}><Link href={href} aria-current={isCurrent(href) ? "page" : undefined}
              onClick={closeNavigation}>{label}</Link></li>
          ))}
          <li className="editorial-nav-more">
            <details ref={more}>
              <summary>Explore <span aria-hidden="true">⌄</span></summary>
              <div className="editorial-nav-dropdown">
                <div>
                  <p>Topics</p>
                  <ul>{EDITORIAL_CATEGORIES.map(({ slug, navLabel }) => (
                    <li key={slug}><Link href={`/categories/${slug}`} onClick={closeNavigation}
                      aria-current={pathname === `/categories/${slug}` ? "page" : undefined}>{navLabel}</Link></li>
                  ))}</ul>
                </div>
                <div>
                  <p>Profile</p>
                  <ul>{profileLinks.map(({ href, label }) => (
                    <li key={href}><Link href={href} onClick={closeNavigation}
                      aria-current={isCurrent(href) ? "page" : undefined}>{label}</Link></li>
                  ))}</ul>
                </div>
              </div>
            </details>
          </li>
          {!hideSearchLink && <li><Link href="/search" aria-current={isCurrent("/search") ? "page" : undefined}
            onClick={closeNavigation}>Search</Link></li>}
          <li><Link href="/recruiters" className="editorial-nav-cta"
            aria-current={isCurrent("/recruiters") ? "page" : undefined} onClick={closeNavigation}
            data-analytics-event="recruiter_cta_click" data-analytics-component="site_nav">
            For recruiters <span aria-hidden="true">↗</span>
          </Link></li>
        </ul>
      </div>
    </nav>
  );
}
