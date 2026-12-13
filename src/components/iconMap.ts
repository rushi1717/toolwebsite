import { TOOLS } from "@/lib/tools";
import { GLYPHS, resolveGlyph } from "./icons";
import { ACCENTS, NEW_BASES } from "./iconExtras";
import { ICON_TABLE } from "./iconTable";

/**
 * Every tool gets a unique icon = base glyph + optional drawn corner mark.
 *   1. ICON_TABLE (iconTable.ts) is the hand-made assignment.
 *   2. Tools not in the table use the keyword rules in icons.tsx. The first tool on a
 *      glyph keeps it plain; any other tool sharing it gets the next unused corner mark,
 *      so a newly added tool can never end up with a duplicate icon.
 */
export type ToolIconSpec = { base: string; accent: string | null };

export const BASES: Record<string, unknown> = { ...GLYPHS, ...NEW_BASES };
const ACCENT_KEYS = Object.keys(ACCENTS);

function parseTable(): Map<string, ToolIconSpec> {
  const out = new Map<string, ToolIconSpec>();
  for (const raw of ICON_TABLE.split("\n")) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const [slug, base, accent] = line.split(/\s+/);
    if (slug && base) out.set(slug, { base, accent: accent ?? null });
  }
  return out;
}

let cache: Map<string, ToolIconSpec> | null = null;

function build(): Map<string, ToolIconSpec> {
  const map = new Map<string, ToolIconSpec>();
  const table = parseTable();
  const used = new Set<string>();
  const key = (s: ToolIconSpec) => `${s.base}|${s.accent ?? ""}`;

  for (const [slug, spec] of table) {
    if (BASES[spec.base] && (!spec.accent || ACCENTS[spec.accent])) {
      map.set(slug, spec);
      used.add(key(spec));
    }
  }

  for (const t of TOOLS) {
    if (map.has(t.slug)) continue;
    const base = resolveGlyph(t.slug, t.category) ?? "grid";
    let spec: ToolIconSpec = { base, accent: null };
    for (let i = 0; used.has(key(spec)) && i < ACCENT_KEYS.length; i++) {
      spec = { base, accent: ACCENT_KEYS[i] };
    }
    map.set(t.slug, spec);
    used.add(key(spec));
  }
  return map;
}

export function getToolIcon(slug: string, category: string): ToolIconSpec {
  cache ??= build();
  return cache.get(slug) ?? { base: resolveGlyph(slug, category) ?? "grid", accent: null };
}
