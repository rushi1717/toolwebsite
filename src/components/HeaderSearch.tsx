"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { searchTools } from "@/lib/tools";

/**
 * Search in the top bar, available on every page. Press "/" anywhere to jump to it.
 * On phones the box is replaced by a search icon that opens the full /search page.
 */
export function HeaderSearch() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName) && !el.isContentEditable) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const results = q.trim() ? searchTools(q).slice(0, 7) : [];
  const go = (slug: string) => { setOpen(false); setQ(""); router.push(`/${slug}`); };

  return (
    <>
      <div className="hsearch" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
        <input
          ref={input}
          type="search"
          value={q}
          placeholder="Search tools"
          aria-label="Search tools"
          autoComplete="off"
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setOpen(false);
            if (e.key === "Enter" && results[0]) go(results[0].slug);
          }}
        />
        <kbd aria-hidden="true">/</kbd>
        {open && q.trim() && (
          <ul>
            {results.length ? results.map((t) => (
              <li key={t.slug}>
                <Link href={`/${t.slug}`} onClick={() => { setOpen(false); setQ(""); }}>
                  <strong>{t.name}</strong>
                  <span>{t.desc}</span>
                </Link>
              </li>
            )) : <li className="none">No tool found. Try a shorter word.</li>}
          </ul>
        )}
      </div>

      <Link href="/search" className="hsearch-btn" aria-label="Search tools">
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <circle cx="11" cy="11" r="7" />
          <path d="M16.5 16.5L21 21" />
        </svg>
      </Link>
    </>
  );
}