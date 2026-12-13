"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ToolCard } from "./ToolCard";
import type { Tool } from "@/lib/tools";

export type CardTool = Pick<
  Tool,
  "slug" | "name" | "category" | "icon" | "desc" | "tag" | "keywords"
>;
type Group = { id: string; label: string; slugs: string[] };

type Props = {
  tools: CardTool[];
  groups: Group[];
  /** Lower-case noun for the search placeholder, e.g. "image". */
  noun: string;
};

const SearchIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <circle cx="11" cy="11" r="6.5" />
    <path d="m20 20-3.6-3.6" />
  </svg>
);

/**
 * Every tool is rendered in the first (server) HTML, so search engines see the full list.
 * Filtering only hides cards afterwards, in the browser.
 */
export function CategoryBrowser({ tools, groups, noun }: Props) {
  const [active, setActive] = useState("all");
  const [query, setQuery] = useState("");

  const hasPopular = tools.some((t) => t.tag === "Popular");
  const tabs = useMemo(() => {
    if (!groups.length) return [];
    return [
      { id: "all", label: `All (${tools.length})` },
      ...(hasPopular ? [{ id: "popular", label: "Popular" }] : []),
      ...groups.map((g) => ({ id: g.id, label: g.label })),
    ];
  }, [groups, tools.length, hasPopular]);

  const visible = useMemo(() => {
    const group = groups.find((g) => g.id === active);
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return tools.filter((t) => {
      if (active === "popular" && t.tag !== "Popular") return false;
      if (group && !group.slugs.includes(t.slug)) return false;
      if (!words.length) return true;
      const hay =
        `${t.name} ${t.desc} ${(t.keywords ?? []).join(" ")}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }, [tools, groups, active, query]);

  const showSearch = tools.length > 8;
  const searchOnly = tabs.length === 0;

  const tabsRef = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ left: false, right: false });

  useEffect(() => {
    const el = tabsRef.current;
    if (!el) return;
    const update = () =>
      setEdge({
        left: el.scrollLeft > 4,
        right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
      });
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [groups, tools.length]);

  return (
    <div className="cat-browser">
      {(tabs.length > 0 || showSearch) && (
        <div
          className={
            searchOnly ? "cat-toolbar cat-toolbar--search-only" : "cat-toolbar"
          }
        >
          {tabs.length > 0 && (
            <div
              ref={tabsRef}
              className="cat-tabs"
              data-fade-left={edge.left}
              data-fade-right={edge.right}
              role="group"
              aria-label="Filter tools"
            >
              {tabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className="cat-tab"
                  aria-pressed={active === t.id}
                  onClick={() => setActive(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          )}
          {showSearch && (
            <label className="cat-search">
              <span className="cat-sr">Search {noun} tools</span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${noun} tools…`}
                autoComplete="off"
              />
              <SearchIcon />
            </label>
          )}
        </div>
      )}

      <p className="cat-sr" aria-live="polite">
        {visible.length} {visible.length === 1 ? "tool" : "tools"} shown
      </p>

      <div className="tools">
        {visible.map((t) => (
          <ToolCard key={t.slug} tool={t} />
        ))}
      </div>

      {visible.length === 0 && (
        <p className="cat-empty">
          No {noun} tools match that.{" "}
          <button
            type="button"
            className="cat-reset"
            onClick={() => {
              setQuery("");
              setActive("all");
            }}
          >
            Clear filters
          </button>
        </p>
      )}
    </div>
  );
}
