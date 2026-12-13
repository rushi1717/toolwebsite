"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CATEGORIES, TOOLS, searchTools } from "@/lib/tools";
import { GLYPHS, resolveCategoryGlyph, resolveGlyph } from "@/components/icons";
import { clearRecent, getRecent, pushRecent, removeRecent } from "@/lib/recent";

const POPULAR = TOOLS.filter((t) => t.tag === "Popular").slice(0, 14);

function SearchInner() {
  const params = useSearchParams();
  const router = useRouter();
  const q = params.get("q") ?? "";
  const [value, setValue] = useState(q);
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    setValue(q);
    if (q) pushRecent(q);
    setRecent(getRecent());
  }, [q]);

  function update(next: string) {
    setValue(next);
    router.replace(next ? `/search?q=${encodeURIComponent(next)}` : "/search", {
      scroll: false,
    });
  }

  const results = useMemo(() => (q ? searchTools(q, TOOLS) : []), [q]);

  return (
    <div className="spage">
      <div className="spage-bar">
        <Link href="/" className="hsearch-btn" aria-label="Back to all tools">
          <svg viewBox="0 0 24 24">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </Link>

        <div className="spage-field">
          <span className="spage-lens" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-4-4" />
            </svg>
          </span>
          <input
            type="search"
            value={value}
            onChange={(e) => update(e.target.value)}
            placeholder="Search tools"
            aria-label="Search tools"
            autoFocus
          />
          {value && (
            <button
              type="button"
              className="spage-clear"
              onClick={() => update("")}
              aria-label="Clear search"
            >
              <svg viewBox="0 0 24 24">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {q ? (
        results.length ? (
          <>
            <p className="msearch-label">
              {results.length} result{results.length === 1 ? "" : "s"} for “{q}”
            </p>
            <ul className="msearch-list">
              {results.map((t) => {
                const glyph = resolveGlyph(t.slug, t.category) ?? "grid";
                return (
                  <li key={t.slug}>
                    <Link href={`/${t.slug}`} data-cat={t.category}>
                      <span className="badge">
                        <svg viewBox="0 0 24 24">{GLYPHS[glyph]}</svg>
                      </span>
                      <span>
                        <strong>{t.name}</strong>
                        <small>{t.desc}</small>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </>
        ) : (
          <p className="msearch-label">No tools match “{q}”.</p>
        )
      ) : (
        <>
          {recent.length > 0 && (
            <>
              <div className="ssec-head">
                <h2>Recent</h2>
                <button
                  type="button"
                  className="slink"
                  onClick={() => {
                    clearRecent();
                    setRecent([]);
                  }}
                >
                  Clear
                </button>
              </div>
              <ul className="srecent">
                {recent.map((term) => (
                  <li key={term}>
                    <button
                      type="button"
                      className="srecent-main"
                      onClick={() => update(term)}
                    >
                      <svg viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="8.5" />
                        <path d="M12 7.5V12l3 1.8" />
                      </svg>
                      <span>{term}</span>
                    </button>
                    <button
                      type="button"
                      className="srecent-x"
                      aria-label={`Remove ${term}`}
                      onClick={() => {
                        removeRecent(term);
                        setRecent(getRecent());
                      }}
                    >
                      <svg viewBox="0 0 24 24">
                        <path d="M6 6l12 12M18 6L6 18" />
                      </svg>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}

          <div className="ssec-head">
            <h2>Popular tools</h2>
          </div>
          <div className="chips wrap">
            {POPULAR.map((t) => (
              <Link key={t.slug} href={`/${t.slug}`} className="chip">
                {t.name}
              </Link>
            ))}
          </div>

          <div className="ssec-head">
            <h2>Browse all</h2>
          </div>
          <div className="ctiles">
            {CATEGORIES.map((c) => {
              const glyph = resolveCategoryGlyph(c.id) ?? "grid";
              return (
                <Link
                  key={c.id}
                  href={`/category/${c.id}`}
                  className="ctile"
                  data-cat={c.id}
                >
                  <svg viewBox="0 0 24 24">{GLYPHS[glyph]}</svg>
                  {c.name}
                </Link>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export function SearchPage() {
  return (
    <Suspense fallback={null}>
      <SearchInner />
    </Suspense>
  );
}