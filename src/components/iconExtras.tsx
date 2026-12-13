import type { ReactNode } from "react";

/* Extra base glyphs (24x24, stroke based, currentColor). Same rules as icons.tsx. */
export const NEW_BASES: Record<string, ReactNode> = {
  road: <path d="M8 3L4 21M16 3l4 18M12 5v2M12 11v2M12 17v2" />,
  tape: (
    <>
      <circle cx="10" cy="12" r="6.5" />
      <circle cx="10" cy="12" r="2" />
      <path d="M16.5 12H21v5h-9" />
    </>
  ),
  field: (
    <>
      <path d="M2.5 19L6 7h12l3.5 12z" />
      <path d="M12 7v12M4.2 13h15.6" />
    </>
  ),
  spoon: (
    <>
      <ellipse cx="12" cy="7.5" rx="4" ry="5" />
      <path d="M12 12.5V21" />
    </>
  ),
  cup: (
    <>
      <path d="M5 6h12v8a5 5 0 01-5 5h-2a5 5 0 01-5-5z" />
      <path d="M17 8h1.5a2.5 2.5 0 010 5H17" />
    </>
  ),
  bottle: (
    <>
      <path d="M10 3h4M10.5 3v4l-2 3v10a1 1 0 001 1h5a1 1 0 001-1V10l-2-3V3" />
      <path d="M8.5 14h7" />
    </>
  ),
  jug: (
    <>
      <path d="M7 7h8l2 3v10a1 1 0 01-1 1H8a1 1 0 01-1-1z" />
      <path d="M9 7V4h4v3M17 11h2.5v6H17" />
    </>
  ),
  kettlebell: (
    <>
      <circle cx="12" cy="14.5" r="6.5" />
      <path d="M8.3 9a4.2 4.2 0 017.4 0" />
    </>
  ),
  rock: (
    <>
      <path d="M4 17l3-8 5-3 6 4 2 7z" />
      <path d="M7 9l5 3 6-2M12 12v5" />
    </>
  ),
  truck: (
    <>
      <path d="M2 6h11v10H2zM13 9h4l3 3v4h-7" />
      <circle cx="6.5" cy="17.5" r="1.8" />
      <circle cx="16.5" cy="17.5" r="1.8" />
    </>
  ),
  disk: (
    <>
      <path d="M5 3h10l4 4v13a1 1 0 01-1 1H5a1 1 0 01-1-1V4a1 1 0 011-1z" />
      <path d="M8 3v5h6V3M8 21v-7h8v7" />
    </>
  ),
  gauge: (
    <>
      <path d="M4 18a8 8 0 1116 0" />
      <path d="M12 18l3.5-5M6 18h1.5M16.5 18H18M12 10v1.5" />
    </>
  ),
  sailboat: (
    <>
      <path d="M12 3v13M12 4c4 2 6 6 6 10h-6M12 8c-3 2-4 4-4 8h4M4 18h16l-2 3H6z" />
    </>
  ),
  hexagon: <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" />,
  octagon: <path d="M8.5 3h7L21 8.5v7L15.5 21h-7L3 15.5v-7z" />,
  users: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 20a6 6 0 0112 0" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M17 14a5 5 0 014 5" />
    </>
  ),
  dieTri: (
    <>
      <path d="M12 3l9 16H3z" />
      <path d="M12 9.5v5" />
    </>
  ),
  dieCube: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <path d="M8.5 8.5h.01M15.5 8.5h.01M8.5 15.5h.01M15.5 15.5h.01M12 12h.01" />
    </>
  ),
  dieDiamond: (
    <>
      <path d="M12 2l9 10-9 10-9-10z" />
      <path d="M3 12h18" />
    </>
  ),
  diePent: (
    <>
      <path d="M12 3l8.5 6.2-3.2 10H6.7L3.5 9.2z" />
      <path d="M12 8l4 3-1.5 5h-5L8 11z" />
    </>
  ),
  dieIco: (
    <>
      <path d="M12 2.5l8.5 5v9l-8.5 5-8.5-5v-9z" />
      <path d="M12 7l4.5 8h-9z" />
    </>
  ),
};

/* Small marks drawn in the bottom-right corner (roughly x/y 13..23). */
export const ACCENTS: Record<string, ReactNode> = {
  r: <path d="M14 18h7m-3-3l3 3-3 3" />,
  l: <path d="M21 18h-7m3-3l-3 3 3 3" />,
  u: <path d="M18 22v-8m-3 3l3-3 3 3" />,
  d: <path d="M18 14v8m-3-3l3 3 3-3" />,
  plus: <path d="M18 14v8M14 18h8" />,
  minus: <path d="M14 18h8" />,
  check: <path d="M14.5 18.5l3 3 5-6" />,
  x: <path d="M15 15l6 6M21 15l-6 6" />,
  spark: <path d="M18 13.5l1.3 3.2 3.2 1.3-3.2 1.3L18 22.5l-1.3-3.2L13.5 18l3.2-1.3z" />,
  dots: <path d="M14 18h.01M18 18h.01M22 18h.01" strokeWidth={3} />,
  search: (
    <>
      <circle cx="17" cy="17" r="3" />
      <path d="M19.3 19.3L22 22" />
    </>
  ),
  swap: <path d="M14 16h8l-2.5-2.5M22 20h-8l2.5 2.5" />,
  wave: <path d="M13.5 18c1.5-2.5 3-2.5 4.5 0s3 2.5 4.5 0" />,
  hash: <path d="M16 14l-1 8M21 14l-1 8M14 16.5h8M13.5 19.5h8" />,
  pct: (
    <>
      <path d="M21 14l-6 8" />
      <circle cx="15.5" cy="15.5" r="1" />
      <circle cx="20.5" cy="20.5" r="1" />
    </>
  ),
  dot: <circle cx="18" cy="18" r="2" fill="currentColor" />,
  slash: <path d="M14.5 22l7-8" />,
};
