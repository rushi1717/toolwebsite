import type { CSSProperties, ReactNode } from "react";
import { GLYPHS, hueForCategory, resolveCategoryGlyph } from "./icons";
import { BASES, getToolIcon } from "./iconMap";
import { ACCENTS } from "./iconExtras";

type Props = {
  slug: string;
  /** Optional: without it the slug rules still apply. */
  category?: string;
  /** Existing short label from the registry, used when no glyph matches. */
  icon?: string;
  size?: number;
};

export function ToolIcon({ slug, category = "", icon }: Props) {
  // Every tool gets a unique glyph (+ drawn corner mark), see iconMap.ts.
  const { base, accent } = getToolIcon(slug, category);
  const art = BASES[base] as ReactNode | undefined;
  const style = { "--ico-h": hueForCategory(category) } as CSSProperties;

  return (
    <span className="tool-icon" style={style} aria-hidden="true">
      {art ? (
        accent && ACCENTS[accent] ? (
          <svg viewBox="0 0 24 24">
            <defs>
              <mask id="ico-cut" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
                <rect width="24" height="24" fill="#fff" />
                <circle cx="18" cy="18" r="6.6" fill="#000" />
              </mask>
            </defs>
            <g mask="url(#ico-cut)">
              <g transform="translate(1 1) scale(0.72)" strokeWidth={2.6}>
                {art}
              </g>
            </g>
            <g>{ACCENTS[accent]}</g>
          </svg>
        ) : (
          <svg viewBox="0 0 24 24">{art}</svg>
        )
      ) : (
        <span className="tool-icon-text">{icon?.slice(0, 2) ?? "•"}</span>
      )}
    </span>
  );
}

export function CategoryIcon({ category, id, icon }: CategoryIconProps) {
  const key = (category ?? id ?? "").trim().toLowerCase();
  const glyph = resolveCategoryGlyph(key);
  const style = { "--ico-h": hueForCategory(key) } as CSSProperties;

  return (
    <span className="tool-icon tool-icon--sm" style={style} aria-hidden="true">
      {glyph ? (
        <svg viewBox="0 0 24 24">{GLYPHS[glyph]}</svg>
      ) : (
        <span className="tool-icon-text">{icon?.slice(0, 2) ?? key.slice(0, 2).toUpperCase()}</span>
      )}
    </span>
  );
}

type CategoryIconProps = {
  /** Either prop name is accepted, whichever the caller already uses. */
  category?: string;
  id?: string;
  icon?: string;
  size?: number;
};

// export function CategoryIcon({ category, id, icon, size = 18 }: CategoryIconProps) {
//   const key = (category ?? id ?? "").trim().toLowerCase();
//   const glyph = resolveCategoryGlyph(key);
//   const style = { "--ico-h": hueFor(key || "grid") } as CSSProperties;

//   return (
//     <span className="tool-icon tool-icon--sm" style={style} aria-hidden="true">
//       {glyph ? (
//         <svg viewBox="0 0 24 24">{GLYPHS[glyph]}</svg>
//       ) : (
//         <span className="tool-icon-text">{icon?.slice(0, 2) ?? key.slice(0, 2).toUpperCase()}</span>
//       )}
//     </span>
//   );
// }