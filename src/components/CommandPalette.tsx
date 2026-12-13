"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES, TOOLS, searchTools } from "@/lib/tools";
import { pushRecent } from "@/lib/recent";

type Item =
  | { kind: "cat"; id: string; name: string; blurb: string }
  | { kind: "tool"; slug: string; name: string; desc: string; category: string };

function catLabel(id: string) {
  return CATEGORIES.find((c) => c.id === id)?.name ?? id;
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [index, setIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-search", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("open-search", onOpen);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (open) {
      setQ("");
      setIndex(0);
      const id = window.setTimeout(() => inputRef.current?.focus(), 0);
      return () => window.clearTimeout(id);
    }
  }, [open]);

  const term = q.trim().toLowerCase();

  const items = useMemo<Item[]>(() => {
    if (!term) {
      return TOOLS.filter((t) => t.tag === "Popular")
        .slice(0, 8)
        .map((t) => ({
          kind: "tool" as const,
          slug: t.slug,
          name: t.name,
          desc: t.desc,
          category: t.category,
        }));
    }
    const tools = searchTools(term, TOOLS)
      .slice(0, 8)
      .map((t) => ({
        kind: "tool" as const,
        slug: t.slug,
        name: t.name,
        desc: t.desc,
        category: t.category,
      }));
    const cats = CATEGORIES.filter((c) =>
      `${c.name} ${c.blurb}`.toLowerCase().includes(term),
    )
      .slice(0, 4)
      .map((c) => ({
        kind: "cat" as const,
        id: c.id,
        name: c.name,
        blurb: c.blurb,
      }));
    return [...tools, ...cats];
  }, [term]);

  useEffect(() => setIndex(0), [term]);

  function go(item: Item) {
    setOpen(false);
    if (item.kind === "cat") router.push(`/category/${item.id}`);
    else {
      if (term) pushRecent(term);
      router.push(`/${item.slug}`);
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIndex((i) => Math.min(i + 1, items.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && items[index]) {
      e.preventDefault();
      go(items[index]);
    }
  }

  if (!open) return null;

  return (
    <div className="cmdk" onClick={() => setOpen(false)}>
      <div
        className="cmdk-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Search tools"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="cmdk-bar">
          <svg viewBox="0 0 24 24" className="cmdk-lens" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-4-4" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Search 500+ free tools, categories, formats…"
            aria-label="Search"
            autoComplete="off"
            spellCheck={false}
          />
          <button
            type="button"
            className="cmdk-esc"
            onClick={() => setOpen(false)}
          >
            Esc
          </button>
        </div>

        <div className="cmdk-list" role="listbox">
          {items.length === 0 && <p className="cmdk-none">No tools match “{q}”.</p>}
          {items.map((item, i) => {
            const cat = item.kind === "cat" ? item.id : item.category;
            return (
              <button
                key={item.kind === "cat" ? `c-${item.id}` : `t-${item.slug}`}
                type="button"
                role="option"
                aria-selected={i === index}
                className={i === index ? "cmdk-item active" : "cmdk-item"}
                onMouseEnter={() => setIndex(i)}
                onClick={() => go(item)}
              >
                <span className="cmdk-text">
                  <strong>{item.name}</strong>
                  <span>{item.kind === "cat" ? item.blurb : item.desc}</span>
                </span>
                <span className="cmdk-badge" data-cat={cat}>
                  {catLabel(cat)}
                </span>
              </button>
            );
          })}
        </div>

        <div className="cmdk-foot">
          <span>↑↓ navigate · ↵ open</span>
          <span>{TOOLS.length}+ free tools · runs locally</span>
        </div>
      </div>
    </div>
  );
}