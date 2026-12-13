"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CATEGORIES, TOOLS } from "@/lib/tools";
import { GLYPHS, resolveCategoryGlyph, hueForCategory } from "@/components/icons";

/**
 * Sidebar (and mobile bottom bar) order: the categories people use most come first.
 * Anything not listed here keeps its original order and goes after these.
 */
const POPULAR_FIRST = [
  "image",
  "pdf",
  "watermark",
  "career",
  "text",
  "dev",
  "student",
  "converters",
  "calculators",
  "generators",
  "data",
  "design",
];

const ORDERED_CATEGORIES = [...CATEGORIES].sort((a, b) => {
  const ia = POPULAR_FIRST.indexOf(a.id);
  const ib = POPULAR_FIRST.indexOf(b.id);
  return (ia === -1 ? Infinity : ia) - (ib === -1 ? Infinity : ib);
}); // stable sort: unlisted categories keep their original relative order

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      <Link href="/" className="side-brand">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="7.5" width="18" height="12" rx="2" />
          <path d="M9 7.5V6a2 2 0 012-2h2a2 2 0 012 2v1.5" />
        </svg>
        Toolbox
      </Link>

      <nav aria-label="Categories">
        <ul className="side-list">
          <li>
            <Link
              href="/"
              className="side-item"
              data-cat="all"
              aria-current={pathname === "/" ? "page" : undefined}
            >
              <span className="side-icon" style={{ "--ico-h": hueForCategory("all") } as CSSProperties}>
                <svg viewBox="0 0 24 24">{GLYPHS.grid}</svg>
              </span>
              <span className="side-name">All Tools</span>
              <span className="side-count">{TOOLS.length}</span>
            </Link>
          </li>
          {ORDERED_CATEGORIES.map((c) => {
            const glyph = resolveCategoryGlyph(c.id) ?? "grid";
            const href = `/category/${c.id}`;
            return (
              <li key={c.id}>
                <Link
                  href={href}
                  className="side-item"
                  data-cat={c.id}
                  aria-current={pathname === href ? "page" : undefined}
                >
                  <span
                    className="side-icon"
                    style={{ "--ico-h": hueForCategory(c.id) } as CSSProperties}
                  >
                    <svg viewBox="0 0 24 24">{GLYPHS[glyph]}</svg>
                  </span>
                  <span className="side-name">{c.name}</span>
                  <span className="side-count">
                    {TOOLS.filter((t) => t.category === c.id).length}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}