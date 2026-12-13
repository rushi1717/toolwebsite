import type { CSSProperties, ReactNode } from "react";

/* 24x24, stroke-based, currentColor. Every glyph shares the same geometry rules. */
export const GLYPHS: Record<string, ReactNode> = {
  pad: (
    <>
      <rect x="6" y="6" width="12" height="12" rx="1.5" />
      <path d="M3 12h3M18 12h3M12 3v3M12 18v3" />
    </>
  ),
  shrink: (
    <>
      <rect x="8" y="8" width="8" height="8" rx="1.5" />
      <path d="M8 8L4 4M16 8l4-4M8 16l-4 4M16 16l4 4" />
    </>
  ),
  invert: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 3.5a8.5 8.5 0 010 17z" fill="currentColor" stroke="none" />
    </>
  ),
  opacity: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 8a4 4 0 010 8" />
    </>
  ),
  threshold: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 12h18M6 8.5h4M14 15.5h4" />
    </>
  ),
  flatten: (
    <>
      <path d="M12 3v9m0 0l3-3m-3 3L9 9" />
      <path d="M4 16h16M4 20h16" />
    </>
  ),
  paginate: (
    <>
      <rect x="4" y="3" width="11" height="15" rx="1.5" />
      <path d="M18 6v12a3 3 0 01-3 3H8M7.5 8h4M7.5 12h4" />
    </>
  ),
  redact: (
    <>
      <path d="M4 6h16M4 18h16" />
      <rect
        x="6"
        y="9.5"
        width="9"
        height="5"
        rx="1"
        fill="currentColor"
        stroke="none"
      />
    </>
  ),
  eyedropper: <path d="M15 3.5l5.5 5.5-2 2-1.5-1.5-7 7V20H6v-4l7-7-1.5-1.5z" />,
  flipH: (
    <>
      <path d="M12 3v18" />
      <path d="M9 7L4 12l5 5zM15 7l5 5-5 5z" />
    </>
  ),
  flipV: (
    <>
      <path d="M3 12h18" />
      <path d="M7 9L12 4l5 5zM7 15l5 5 5-5z" />
    </>
  ),
  columns: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M12 4v16" />
    </>
  ),
  rows: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 12h18" />
    </>
  ),
  alignLeft: <path d="M4 6h16M4 10h10M4 14h16M4 18h10" />,
  alignCenter: <path d="M4 6h16M7 10h10M4 14h16M7 18h10" />,
  alignRight: <path d="M4 6h16M10 10h10M4 14h16M10 18h10" />,
  indent: (
    <>
      <path d="M4 6h16M4 12h9M4 18h16" />
      <path d="M9 9l3 3-3 3" />
    </>
  ),
  outdent: (
    <>
      <path d="M4 6h16M4 12h9M4 18h16" />
      <path d="M12 9l-3 3 3 3" />
    </>
  ),
  listOrdered: (
    <>
      <path d="M9 6h12M9 12h12M9 18h12" />
      <path d="M4.5 4.5v4M3.5 8.5h2M4 14h2M4 20h2" />
    </>
  ),
  listBullet: (
    <>
      <path d="M9 6h12M9 12h12M9 18h12" />
      <circle cx="4.5" cy="6" r="1" />
      <circle cx="4.5" cy="12" r="1" />
      <circle cx="4.5" cy="18" r="1" />
    </>
  ),
  quote: <path d="M9 7H5v5h4v5H4M20 7h-4v5h4v5h-5" />,
  brackets: <path d="M8 3.5H5v17h3M16 3.5h3v17h-3" />,
  angle: <path d="M5 19L19 5M5 19h14" />,
  sigma: <path d="M18 4H6l6 8-6 8h12" />,
  pi: <path d="M4 7h16M9 7v11M15 7v11" />,
  sqrt: <path d="M3 13h4l3 6 5-15h6" />,
  fraction: (
    <>
      <path d="M4 19L20 5" />
      <path d="M4 7h5M15 17h5" />
    </>
  ),
  rupee: <path d="M7 4h10M7 9h10M7 4c5 0 5 5 0 5H7l7 10" />,
  percentChange: (
    <>
      <path d="M4 17l6-6M14 6l6 6" />
      <path d="M3 18l3-3 3 3M15 9l3-3 3 3" />
    </>
  ),
  timezone: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.5 2.4 2.5 14.6 0 17" />
      <circle cx="12" cy="12" r="2" />
    </>
  ),
  week: (
    <>
      <rect x="3.5" y="5.5" width="17" height="15" rx="2" />
      <path d="M3.5 10.5h17M8 3v4M16 3v4M7 14h2M12 14h2M17 14h.01M7 17.5h2M12 17.5h2" />
    </>
  ),
  cake: (
    <>
      <path d="M4 20.5h16" />
      <path d="M5.5 20.5v-6A1.5 1.5 0 017 13h10a1.5 1.5 0 011.5 1.5v6" />
      <path d="M9 13V9.5M15 13V9.5M12 13V9.5" />
    </>
  ),
  stopwatch: (
    <>
      <circle cx="12" cy="13" r="7.5" />
      <path d="M12 9.5V13l2.5 1.5M9 2.5h6M12 2.5V5" />
    </>
  ),
  alarm: (
    <>
      <circle cx="12" cy="13" r="7.5" />
      <path d="M12 9.5V13l2.5 1.5M4 5l2-2M20 5l-2-2" />
    </>
  ),
  steps: (
    <path d="M5 20c0-2 1-3 2.5-3S10 18 10 20M14 20c0-2 1-3 2.5-3S19 18 19 20M7 12c0-2 1-3 2.5-3S12 10 12 12M16 4c0-2 1-3 2.5-3S21 2 21 4" />
  ),
  flame: (
    <path d="M12 21c3.5 0 6-2.3 6-5.5 0-4-4-5.5-4-9.5-2 1-3 3-3 5-1-.5-1.5-1.5-1.5-2.5-1.7 1.6-3.5 4-3.5 7C6 18.7 8.5 21 12 21z" />
  ),
  leaf: (
    <>
      <path d="M4 20C4 10 11 4 20 4c0 9-6 16-16 16z" />
      <path d="M4 20L14 10" />
    </>
  ),
  pill: (
    <>
      <rect
        x="3"
        y="8.5"
        width="18"
        height="7"
        rx="3.5"
        transform="rotate(-40 12 12)"
      />
      <path d="M9.5 9.5l5 5" />
    </>
  ),
  stethoscope: (
    <>
      <path d="M6 4v5a4 4 0 008 0V4" />
      <path d="M10 13v3a4 4 0 008 0v-2" />
      <circle cx="18" cy="11" r="2" />
    </>
  ),
  heartPulse: (
    <>
      <path d="M12 20S4.5 15.5 4.5 10A3.8 3.8 0 0112 7.9 3.8 3.8 0 0119.5 10c0 5.5-7.5 10-7.5 10z" />
      <path d="M7 12h2l1.5-2 2 4 1.5-2h3" />
    </>
  ),
  volume: (
    <>
      <path d="M8 3.5h8l-1 17H9z" />
      <path d="M8 9h8M8.5 14h7" />
    </>
  ),
  area: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="1.5" />
      <path d="M8 4v3M16 4v3M4 8h3M4 16h3M20 8h-3M20 16h-3" />
    </>
  ),
  speed: (
    <>
      <path d="M4 17a8.5 8.5 0 1116 0" />
      <path d="M12 17l4-5" />
      <circle cx="12" cy="17" r="1" />
    </>
  ),
  binary: (
    <>
      <rect x="4" y="6" width="4" height="12" rx="1" />
      <rect x="16" y="6" width="4" height="12" rx="1" />
      <path d="M10 12h4" />
    </>
  ),
  ascii: (
    <>
      <path d="M5 18L9 6l4 12M6.5 14h5" />
      <path d="M16 6v12h3" />
    </>
  ),
  unicode: (
    <>
      <path d="M6 5v6a4 4 0 008 0V5" />
      <path d="M18 5v14" />
    </>
  ),
  caseUpper: (
    <>
      <path d="M4 18L8 6l4 12M5.5 14h5" />
      <path d="M15 18V6h2.5a3 3 0 010 6H15" />
    </>
  ),
  caseLower: (
    <>
      <path d="M4 18L8 8l4 10M5.5 14.5h5" />
      <path d="M20 10v8" />
      <circle cx="17" cy="15" r="3" />
    </>
  ),
  caseTitle: (
    <>
      <path d="M4 18L7.5 7l3.5 11M5.3 14h4.4" />
      <path d="M14 18V7h2.2a2.8 2.8 0 010 5.6H14" />
    </>
  ),
  camel: (
    <>
      <path d="M4 17c0-3 1.5-5 3-5s2 1 2 2.5" />
      <path d="M13 17V9h2.5a2.5 2.5 0 010 5H13M9 12v5" />
    </>
  ),
  snake: <path d="M4 8h6a2 2 0 010 4H6a2 2 0 000 4h6" />,
  trim: (
    <>
      <path d="M5 6h14M5 18h14" />
      <path d="M9 10l-3 2 3 2M15 10l3 2-3 2" />
    </>
  ),
  collapseSpace: (
    <>
      <path d="M4 6h16M9 12h6M4 18h16" />
      <path d="M12 9v6" />
    </>
  ),
  palindrome: (
    <>
      <path d="M5 12a7 7 0 0112-4.9M19 12a7 7 0 01-12 4.9" />
      <path d="M17 4v3h-3M7 20v-3h3" />
    </>
  ),
  spellcheck: (
    <>
      <path d="M4 17L7.5 7 11 17M5.4 13.5h4.2" />
      <path d="M14 17l2 2 4-5" />
    </>
  ),
  translate: (
    <>
      <path d="M4 6h8M8 6c0 5-2 8-4 9" />
      <path d="M6 11c1.5 2.5 3.5 3.5 6 4" />
      <path d="M13 19l3-9 3 9M14 16h4" />
    </>
  ),
  outline: <path d="M4 5h16M4 10h10M4 15h13M4 20h8" />,
  toc: (
    <>
      <path d="M4 6h16M7 12h13M7 18h13" />
      <circle cx="4.5" cy="12" r=".8" />
      <circle cx="4.5" cy="18" r=".8" />
    </>
  ),
  footnote: (
    <>
      <path d="M4 4h16v12H9l-5 4z" />
      <path d="M8 8h8M8 11h5" />
    </>
  ),
  citation: <path d="M7 5H4v6h3l-2 5M17 5h-3v6h3l-2 5" />,
  plagiarism: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5M9 11h4M11 9v4" />
    </>
  ),
  keywordDensity: (
    <>
      <path d="M4 7h9M4 12h13M4 17h7" />
      <circle cx="18" cy="7" r="2.5" />
    </>
  ),
  backlink: (
    <>
      <path d="M4 8h7a5 5 0 010 10H7" />
      <path d="M4 4v4h4" />
    </>
  ),
  redirect: (
    <>
      <path d="M4 8h10a4 4 0 010 8H8" />
      <path d="M10 13l-3 3 3 3" />
    </>
  ),
  utm: (
    <>
      <rect x="4" y="6" width="16" height="12" rx="2" />
      <path d="M8 10l2 4 2-4" />
    </>
  ),
  urlParse: (
    <>
      <path d="M9 6h11v12H9z" />
      <path d="M6 9v9h9" />
    </>
  ),
  dns: (
    <>
      <rect x="4" y="4" width="16" height="7" rx="2" />
      <rect x="4" y="13" width="16" height="7" rx="2" />
      <path d="M8 7.5h.01M8 16.5h.01" />
    </>
  ),
  ssl: (
    <>
      <rect x="6" y="10.5" width="12" height="9" rx="2" />
      <path d="M9 10.5V8a3 3 0 016 0v2.5M12 14v2.5" />
    </>
  ),
  cert: (
    <>
      <path d="M6 3.5h12v13l-6 4-6-4z" />
      <path d="M9.5 9l1.8 1.8L15 7" />
    </>
  ),
  signature: (
    <>
      <path d="M4 17c3-1 3-8 5-8s1 6 3 6 2-4 4-4" />
      <path d="M4 20.5h16" />
    </>
  ),
  hmac: <path d="M4 12h4l2-4 3 8 2-4h5" />,
  salt: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M8 12h.01M12 9h.01M15 13h.01M10 15h.01" />
    </>
  ),
  totp: (
    <>
      <rect x="7" y="3" width="10" height="18" rx="2" />
      <path d="M10 7h4M10 11h4M10 15h4" />
    </>
  ),
  vault: (
    <>
      <rect x="3" y="4.5" width="18" height="15" rx="2" />
      <circle cx="12" cy="12" r="4" />
      <path d="M12 8v2M12 14v2M8 12h2M14 12h2" />
    </>
  ),
  shred: (
    <>
      <path d="M8 3.5h8v6H8z" />
      <path d="M6 12h.5v8M10 12h.5v8M14 12h.5v8M18 12h.5v8" />
    </>
  ),
  zip: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M12 3v6M12 9h2M12 12h2M12 15h2" />
    </>
  ),
  diff: (
    <>
      <path d="M7 4v16M17 4v16" />
      <path d="M4 9h6M14 15h6" />
    </>
  ),
  patch: (
    <>
      <path d="M4 6h10v12H4z" />
      <path d="M8 12h8M14 9l3 3-3 3" />
    </>
  ),
  version: (
    <>
      <path d="M5 12a7 7 0 107-7" />
      <path d="M12 3v4M12 7l3-2" />
    </>
  ),
  license: (
    <>
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <path d="M8 8h8M8 12h8M8 16h4" />
    </>
  ),
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  calc: (
    <>
      <rect x="4.5" y="3" width="15" height="18" rx="2.5" />
      <path d="M8 7.5h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01" />
    </>
  ),
  percent: (
    <>
      <path d="M19 5L5 19" />
      <circle cx="7.5" cy="7.5" r="2.5" />
      <circle cx="16.5" cy="16.5" r="2.5" />
    </>
  ),
  money: (
    <>
      <rect x="2.5" y="6.5" width="19" height="11" rx="2" />
      <circle cx="12" cy="12" r="2.6" />
    </>
  ),
  receipt: (
    <>
      <path d="M6 3.5h12v17l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4z" />
      <path d="M9 8h6M9 12h6" />
    </>
  ),
  chart: <path d="M4 20V11M10 20V5M16 20v-6M22 20H2" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 1.8" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5.5" width="17" height="15" rx="2" />
      <path d="M8 3v4M16 3v4M3.5 10.5h17" />
    </>
  ),
  text: <path d="M4 7h16M4 12h11M4 17h7" />,
  case: (
    <>
      <path d="M3.5 17l3-9 3 9M4.5 14h4" />
      <circle cx="16.5" cy="14.5" r="3" />
      <path d="M19.5 11.5v6" />
    </>
  ),
  sort: (
    <>
      <path d="M4 6h9M4 12h6M4 18h3" />
      <path d="M18 8v9m0 0l3-3m-3 3l-3-3" />
    </>
  ),
  filter: <path d="M3.5 5h17l-6.5 7.5V20l-4-2.5v-5z" />,
  dedupe: (
    <>
      <rect x="3" y="3" width="12" height="12" rx="2" />
      <path d="M9 9h10a2 2 0 012 2v8a2 2 0 01-2 2H11a2 2 0 01-2-2z" />
    </>
  ),
  hash: <path d="M9 3.5L7 20.5M17 3.5l-2 17M3.5 9h17M3 15h17" />,
  key: (
    <>
      <circle cx="8" cy="8" r="4" />
      <path d="M10.8 10.8L19 19m-3.2 0l-2-2m4.4-1.4l-2-2" />
    </>
  ),
  lock: (
    <>
      <rect x="4.5" y="10.5" width="15" height="9.5" rx="2" />
      <path d="M8 10.5V8a4 4 0 018 0v2.5" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3l7 3v6c0 4.2-2.9 7.5-7 9-4.1-1.5-7-4.8-7-9V6z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),
  qr: (
    <>
      <rect x="3.5" y="3.5" width="6" height="6" rx="1" />
      <rect x="14.5" y="3.5" width="6" height="6" rx="1" />
      <rect x="3.5" y="14.5" width="6" height="6" rx="1" />
      <path d="M15 15h2v2h-2zM19.5 19.5H21" />
    </>
  ),
  barcode: <path d="M4 5v14M7 5v14M10 5v10M13 5v14M16 5v10M19.5 5v14" />,
  image: (
    <>
      <rect x="3" y="4.5" width="18" height="15" rx="2" />
      <circle cx="8.5" cy="10" r="1.6" />
      <path d="M4 17l4.5-4.5L13 17l3-3 4 4" />
    </>
  ),
  crop: <path d="M7 4v13h13M4 7h13v13" />,
  palette: (
    <>
      <path d="M12 3.5a8.5 8.5 0 100 17c1.4 0 2-1 1.5-2-.6-1.2.2-2.5 1.6-2.5h1.4a4 4 0 004-4c0-4.7-3.9-8.5-8.5-8.5z" />
      <circle cx="8" cy="10" r="1" />
      <circle cx="12" cy="7.5" r="1" />
      <circle cx="15.5" cy="10" r="1" />
    </>
  ),
  code: <path d="M9 7l-5 5 5 5M15 7l5 5-5 5" />,
  braces: (
    <path d="M9 3.5c-2 0-2.5 1-2.5 3s0 3.5-2 4.5c2 1 2 2.5 2 4.5s.5 3 2.5 3M15 3.5c2 0 2.5 1 2.5 3s0 3.5 2 4.5c-2 1-2 2.5-2 4.5s-.5 3-2.5 3" />
  ),
  terminal: (
    <>
      <rect x="3" y="4.5" width="18" height="15" rx="2" />
      <path d="M7.5 10l2.5 2.5-2.5 2.5M13 15h4" />
    </>
  ),
  regex: (
    <>
      <circle cx="7" cy="12" r="2" />
      <path d="M14 8v8M10.5 10l7 4M17.5 10l-7 4" />
    </>
  ),
  link: (
    <path d="M10 13.5a3.5 3.5 0 005 0l3-3a3.5 3.5 0 00-5-5l-1 1M14 10.5a3.5 3.5 0 00-5 0l-3 3a3.5 3.5 0 005 5l1-1" />
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.5 2.4 2.5 14.6 0 17M12 3.5c-2.5 2.4-2.5 14.6 0 17" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="2" />
      <path d="M3.5 7l8.5 6 8.5-6" />
    </>
  ),
  phone: (
    <path d="M8 3.5l2.5 4-2 2a11 11 0 005 5l2-2 4 2.5-1.5 3.5a1.5 1.5 0 01-1.7.9C10.5 18.6 5.4 13.5 4.6 7.2A1.5 1.5 0 015.5 5.5z" />
  ),
  cloud: (
    <path d="M7 18.5h10a4 4 0 00.5-8 5.5 5.5 0 00-10.5 1.3A3.4 3.4 0 007 18.5z" />
  ),
  database: (
    <>
      <ellipse cx="12" cy="6" rx="7.5" ry="3" />
      <path d="M4.5 6v12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6" />
      <path d="M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3" />
    </>
  ),
  table: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 9.5h18M9.5 9.5V20" />
    </>
  ),
  file: (
    <>
      <path d="M13 3.5H6.5A1.5 1.5 0 005 5v14a1.5 1.5 0 001.5 1.5h11A1.5 1.5 0 0019 19V9.5z" />
      <path d="M13 3.5V9.5h6" />
    </>
  ),
  doc: (
    <>
      <path d="M13 3.5H6.5A1.5 1.5 0 005 5v14a1.5 1.5 0 001.5 1.5h11A1.5 1.5 0 0019 19V9.5z" />
      <path d="M13 3.5V9.5h6M8.5 13h7M8.5 16.5h4" />
    </>
  ),
  folder: (
    <path d="M3.5 6.5A1.5 1.5 0 015 5h4l2 2.5h8A1.5 1.5 0 0120.5 9v8A1.5 1.5 0 0119 18.5H5A1.5 1.5 0 013.5 17z" />
  ),
  pdf: (
    <>
      <path d="M13 3.5H6.5A1.5 1.5 0 005 5v14a1.5 1.5 0 001.5 1.5h11A1.5 1.5 0 0019 19V9.5z" />
      <path d="M13 3.5V9.5h6" />
      <path d="M8.5 15.5h7" />
    </>
  ),
  scissors: (
    <>
      <circle cx="6.5" cy="6.5" r="2.5" />
      <circle cx="6.5" cy="17.5" r="2.5" />
      <path d="M8.6 8.2L19 17M8.6 15.8L19 7" />
    </>
  ),
  merge: (
    <>
      <path d="M6 4v6a4 4 0 004 4h4a4 4 0 014 4v2" />
      <path d="M18 20l-3-3m3 3l3-3" />
    </>
  ),
  split: (
    <>
      <path d="M6 4v6a4 4 0 004 4h4a4 4 0 014 4v2" />
      <path d="M6 4v16" />
    </>
  ),
  rotate: (
    <>
      <path d="M4 12a8 8 0 0113.7-5.6L20 8.5" />
      <path d="M20 4v4.5h-4.5" />
      <path d="M20 12a8 8 0 01-13.7 5.6L4 15.5" />
      <path d="M4 20v-4.5h4.5" />
    </>
  ),
  compress: (
    <>
      <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
    </>
  ),
  download: (
    <>
      <path d="M12 4v11m0 0l4-4m-4 4l-4-4" />
      <path d="M4.5 19.5h15" />
    </>
  ),
  upload: (
    <>
      <path d="M12 15V4m0 0l4 4m-4-4L8 8" />
      <path d="M4.5 19.5h15" />
    </>
  ),
  copy: (
    <>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5.5 15H5a1.5 1.5 0 01-1.5-1.5v-8A1.5 1.5 0 015 4h8A1.5 1.5 0 0114.5 5.5V6" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  wand: (
    <>
      <path d="M5 19L15 9" />
      <path d="M15 9l-1.5-1.5L15 6l1.5 1.5z" />
      <path d="M19 3.5v3M17.5 5h3M9 4v2.5M7.75 5.25h2.5" />
    </>
  ),
  sparkle: (
    <path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z" />
  ),
  check: <path d="M4.5 12.5l5 5 10-11" />,
  dice: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <circle cx="9" cy="9" r="1.1" />
      <circle cx="15" cy="15" r="1.1" />
      <circle cx="12" cy="12" r="1.1" />
    </>
  ),
  gamepad: (
    <>
      <rect x="2.5" y="7.5" width="19" height="9" rx="4.5" />
      <path d="M7 10.5v3M5.5 12h3" />
      <circle cx="16" cy="11" r="1" />
      <circle cx="18.5" cy="13.5" r="1" />
    </>
  ),
  heart: (
    <path d="M12 19.5S4.5 15 4.5 9.8A3.8 3.8 0 0112 7.6a3.8 3.8 0 017.5 2.2C19.5 15 12 19.5 12 19.5z" />
  ),
  flask: (
    <>
      <path d="M9 3.5h6M10 3.5v5.2L4.8 18a1.6 1.6 0 001.4 2.5h11.6a1.6 1.6 0 001.4-2.5L14 8.7V3.5" />
      <path d="M7.5 14h9" />
    </>
  ),
  book: (
    <>
      <path d="M5 4.5h6.5A2.5 2.5 0 0114 7v12a2 2 0 00-2-2H5z" />
      <path d="M19 4.5h-6.5A2.5 2.5 0 0010 7v12a2 2 0 012-2h7z" />
    </>
  ),
  graduation: (
    <>
      <path d="M2.5 8.5L12 4l9.5 4.5L12 13z" />
      <path d="M6.5 10.5V16c0 1.5 2.5 2.5 5.5 2.5s5.5-1 5.5-2.5v-5.5" />
    </>
  ),
  clipboard: (
    <>
      <rect x="5" y="4.5" width="14" height="16" rx="2" />
      <path d="M9 4.5V3h6v1.5M9 10h6M9 14h4" />
    </>
  ),
  briefcase: (
    <>
      <rect x="3" y="7.5" width="18" height="12" rx="2" />
      <path d="M9 7.5V6a2 2 0 012-2h2a2 2 0 012 2v1.5" />
    </>
  ),
  wrench: (
    <path d="M15.5 3.5a5 5 0 00-4.2 7.6L4 18.4 5.6 20l7.3-7.3A5 5 0 0020.5 8.5l-3 3-2.5-2.5 3-3a5 5 0 00-2.5-2.5z" />
  ),
  tag: (
    <>
      <path d="M11.5 3.5H19a1.5 1.5 0 011.5 1.5v7.5L12 21l-8.5-8.5z" />
      <circle cx="16" cy="8" r="1.4" />
    </>
  ),
  water: (
    <path d="M12 3.5c3 4 5.5 6.6 5.5 9.6a5.5 5.5 0 01-11 0c0-3 2.5-5.6 5.5-9.6z" />
  ),
  scale: (
    <>
      <path d="M12 3.5v17M6 20.5h12" />
      <path d="M12 6.5L4 9l3 5a3.5 3.5 0 006 0L10 9M12 6.5L20 9l-3 5a3.5 3.5 0 01-6 0" />
    </>
  ),
  ruler: (
    <>
      <rect
        x="2.5"
        y="8"
        width="19"
        height="8"
        rx="1.5"
        transform="rotate(-45 12 12)"
      />
      <path d="M8.5 12.5l1.5 1.5M11.5 9.5l1.5 1.5M14.5 6.5l1.5 1.5" />
    </>
  ),
  thermometer: (
    <>
      <path d="M14 14.8V5.5a2 2 0 10-4 0v9.3a4 4 0 104 0z" />
      <path d="M12 17.5v-5" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2.5 12h2M19.5 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" />
    </>
  ),
  moon: <path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z" />,
  bell: (
    <>
      <path d="M6 16.5V10a6 6 0 1112 0v6.5l1.5 2h-15z" />
      <path d="M10 19.5a2 2 0 004 0" />
    </>
  ),
  mic: (
    <>
      <rect x="9" y="3" width="6" height="10" rx="3" />
      <path d="M5.5 11.5a6.5 6.5 0 0013 0M12 18v3" />
    </>
  ),
  music: (
    <>
      <circle cx="7" cy="17.5" r="2.5" />
      <path d="M9.5 17.5V6l9-2v11.5" />
      <circle cx="16" cy="15.5" r="2.5" />
    </>
  ),
  video: (
    <>
      <rect x="2.5" y="6" width="13" height="12" rx="2" />
      <path d="M15.5 11l6-3.5v9l-6-3.5z" />
    </>
  ),
  camera: (
    <>
      <path d="M3 8.5h3l1.5-2.5h9L18 8.5h3v11H3z" />
      <circle cx="12" cy="14" r="3.5" />
    </>
  ),
  pen: (
    <>
      <path d="M4 20l1.2-4.6L16.6 4l3.4 3.4L8.6 18.8z" />
      <path d="M14.8 5.8l3.4 3.4" />
    </>
  ),
  eraser: (
    <>
      <path d="M8 20h11" />
      <path d="M4.5 15.5l6-6 6.5 6.5-4 4H8z" />
    </>
  ),
  layers: (
    <>
      <path d="M12 3l9 4.5-9 4.5-9-4.5z" />
      <path d="M3.5 12L12 16.5 20.5 12M3.5 16L12 20.5 20.5 16" />
    </>
  ),
  box: (
    <>
      <path d="M12 3l8 4v10l-8 4-8-4V7z" />
      <path d="M4 7l8 4 8-4M12 11v10" />
    </>
  ),
  wifi: (
    <>
      <path d="M2.5 8.5a14 14 0 0119 0M6 12a9 9 0 0112 0M9.5 15.5a4.5 4.5 0 015 0" />
      <circle cx="12" cy="19" r="1" />
    </>
  ),
  cpu: (
    <>
      <rect x="7" y="7" width="10" height="10" rx="2" />
      <path d="M10 2.5v3M14 2.5v3M10 18.5v3M14 18.5v3M2.5 10h3M2.5 14h3M18.5 10h3M18.5 14h3" />
    </>
  ),
  map: (
    <>
      <path d="M9 3.5L3 6v14.5l6-2.5 6 2.5 6-2.5V3.5l-6 2.5z" />
      <path d="M9 3.5v14.5M15 6v14.5" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s6.5-6.2 6.5-11a6.5 6.5 0 10-13 0C5.5 14.8 12 21 12 21z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  cart: (
    <>
      <path d="M3 4.5h2.5l2.5 10h9l2.5-7H7" />
      <circle cx="9.5" cy="18.5" r="1.5" />
      <circle cx="17" cy="18.5" r="1.5" />
    </>
  ),
  ticket: (
    <>
      <path d="M3.5 8.5V6h17v2.5a2.5 2.5 0 000 5V18h-17v-4.5a2.5 2.5 0 000-5z" />
      <path d="M9 6v12" strokeDasharray="2 2.5" />
    </>
  ),
  gift: (
    <>
      <rect x="3.5" y="9" width="17" height="11" rx="1.5" />
      <path d="M3.5 13h17M12 9v11M12 9c-1-2.5-2-4-4-4a2 2 0 000 4zM12 9c1-2.5 2-4 4-4a2 2 0 010 4z" />
    </>
  ),
  star: (
    <path d="M12 3.5l2.7 5.7 6.3.9-4.6 4.4 1.1 6.2-5.5-3-5.5 3 1.1-6.2L3 10.1l6.3-.9z" />
  ),
  flag: <path d="M5 21V3.5h11l-1.5 4 1.5 4H5" />,
  bug: (
    <>
      <rect x="7" y="7.5" width="10" height="12" rx="5" />
      <path d="M12 7.5V4M7 11H3.5M20.5 11H17M7 16H3.5M20.5 16H17" />
    </>
  ),
  fingerprint: (
    <>
      <path d="M5.5 8a8 8 0 0113 0" />
      <path d="M7.5 11.5a5.5 5.5 0 019 0" />
      <path d="M9 15a3 3 0 016 0v3.5" />
      <path d="M12 12.5v6" />
    </>
  ),
  sitemap: (
    <>
      <rect x="9" y="3" width="6" height="5" rx="1" />
      <rect x="3" y="16" width="6" height="5" rx="1" />
      <rect x="15" y="16" width="6" height="5" rx="1" />
      <path d="M12 8v4M6 16v-2h12v2" />
    </>
  ),
  robot: (
    <>
      <rect x="4" y="7.5" width="16" height="11" rx="3" />
      <circle cx="9" cy="13" r="1.2" />
      <circle cx="15" cy="13" r="1.2" />
      <path d="M12 4v3.5M2.5 12v3M21.5 12v3" />
    </>
  ),
  stamp: (
    <>
      <path d="M9 4.5a2 2 0 012-2h2a2 2 0 012 2c0 1.5-1 2.2-1 3.6 0 .8.5 1.4 1.2 1.4H19a2 2 0 012 2v1.5H3V11.5a2 2 0 012-2h2.8c.7 0 1.2-.6 1.2-1.4 0-1.4-1-2.1-1-3.6z" />
      <path d="M5 19.5h14" />
    </>
  ),
  swap: <path d="M4 8.5h13l-3-3M20 15.5H7l3 3" />,
};

const RULES: [RegExp, string][] = [
  [/image-pad|pad-to/, "pad"],
  [/image-invert|invert/, "invert"],
  [/image-threshold|threshold/, "threshold"],
  [/image-opacity|transparen/, "opacity"],
  [/image-flatten|flatten/, "flatten"],
  [/pdf-paginate|page-number/, "paginate"],
  [/redact/, "redact"],
  [/flip-h|mirror-h|horizontal/, "flipH"],
  [/flip-v|mirror-v|vertical/, "flipV"],
  [/column-count|columns/, "columns"],
  [/row-count|rows/, "rows"],
  [/align-left/, "alignLeft"],
  [/align-cent|align-center/, "alignCenter"],
  [/align-right/, "alignRight"],
  [/indent|tab-indent/, "indent"],
  [/outdent/, "outdent"],
  [/ordered-list|number-list/, "listOrdered"],
  [/bullet-list/, "listBullet"],
  [/blockquote|quote/, "quote"],
  [/bracket/, "brackets"],
  [/angle/, "angle"],
  [/sigma|sum-of|sum-calculator/, "sigma"],
  [/sqrt|square-root/, "sqrt"],
  [/fraction|ratio/, "fraction"],
  [/rupee|inr/, "rupee"],
  [/percent-change|increase|decrease/, "percentChange"],
  [/timezone|time-zone/, "timezone"],
  [/week-number|week-of/, "week"],
  [/birthday|cake/, "cake"],
  [/stopwatch/, "stopwatch"],
  [/alarm|countdown/, "alarm"],
  [/step|cadence/, "steps"],
  [/flame|calorie-burn/, "flame"],
  [/leaf|plant/, "leaf"],
  [/pill|dosage/, "pill"],
  [/stethoscope|blood-pressure/, "stethoscope"],
  [/heart-rate|pulse/, "heartPulse"],
  [/volume|liquid/, "volume"],
  [/area|surface/, "area"],
  [/speed|pace/, "speed"],
  [/binary/, "binary"],
  [/ascii/, "ascii"],
  [/unicode|utf-?8/, "unicode"],
  [/upper-case|uppercase/, "caseUpper"],
  [/lower-case|lowercase/, "caseLower"],
  [/title-case/, "caseTitle"],
  [/camel-case|camelcase/, "camel"],
  [/snake-case|snakecase/, "snake"],
  [/trim|whitespace-trim/, "trim"],
  [/collapse-space|extra-space/, "collapseSpace"],
  [/palindrome/, "palindrome"],
  [/spell|grammar/, "spellcheck"],
  [/translate|language/, "translate"],
  [/outline|summar/, "outline"],
  [/table-of-contents|\btoc\b/, "toc"],
  [/footnote|endnote/, "footnote"],
  [/citation|cite/, "citation"],
  [/plagiar/, "plagiarism"],
  [/keyword-density|keyword/, "keywordDensity"],
  [/backlink/, "backlink"],
  [/redirect/, "redirect"],
  [/utm/, "utm"],
  [/url-parse|parse-url/, "urlParse"],
  [/dns/, "dns"],
  [/ssl|tls/, "ssl"],
  [/certificate|\bcert\b/, "cert"],
  [/signature|sign/, "signature"],
  [/hmac/, "hmac"],
  [/salt/, "salt"],
  [/totp|2fa|authenticator/, "totp"],
  [/vault/, "vault"],
  [/shred|wipe/, "shred"],
  [/unzip|archive|zip-file/, "zip"],
  [/diff|compare-text/, "diff"],
  [/patch/, "patch"],
  [/semver|version-bump/, "version"],
  [/licen[cs]e/, "license"],

  /* actions */
  [/crop/, "crop"],
  [/resize|scale|dimension|pixel/, "box"],
  [/compress|shrink|minify/, "compress"],
  [/rotate|flip|mirror/, "rotate"],
  [/merge|combine|join/, "merge"],
  [/split|chunk|burst|separate/, "split"],
  [/watermark|stamp|badge|branding/, "stamp"],
  [/whiteout|whiten|cover/, "eraser"],
  [/hide|layer/, "eye"],
  [/convert/, "swap"],
  [/extract|download|save/, "download"],
  [/upload|import/, "upload"],
  [/analy|report|inspect|stat/, "chart"],
  [/annotate|comment|note/, "clipboard"],
  [/edit|editor|modify/, "pen"],

  /* nouns */
  [/attendance|backlog|revaluation|checklist/, "clipboard"],
  [/cgpa|sgpa|gpa|marks|grade/, "graduation"],
  [
    /emi|loan|interest|amorti|mortgage|sip|roi|ctc|salary|in-hand|tax|gst|vat|invoice/,
    "money",
  ],
  [/pdf/, "pdf"],
  [/hash|sha\d|crc|checksum|md5/, "fingerprint"],
  [/qr/, "qr"],
  [/barcode/, "barcode"],
  [/password|passphrase/, "key"],
  [/uuid|guid|random/, "dice"],
  [/base64|url-encod|percent-encod|hex-encod|html-encod/, "braces"],
  [/json|yaml|toml|xml|ini|csv|tsv/, "table"],
  [/sql|query/, "database"],
  [/regex/, "regex"],
  [/jwt|token|auth|oauth/, "shield"],
  [/encrypt|decrypt|cipher|caesar|vigenere|rot13|morse/, "lock"],
  [/color|colour|rgb|hsl|palette|gradient/, "palette"],
  [/image|jpg|jpeg|png|webp|photo|favicon|thumbnail/, "image"],
  [/timestamp|epoch|date|age|timer/, "clock"],
  [/unit|conversion/, "ruler"],
  [/temperature|celsius|fahrenheit|kelvin/, "thermometer"],
  [/weight|kg|lbs|mass/, "scale"],
  [/bmi|calorie|macro|sleep|water-intake/, "heart"],
  [/recipe|kitchen|cook|bake|cup|gram/, "flask"],
  [/dice|d20|roll|loot|initiative|dnd|rpg/, "dice"],
  [/gamepad|gaming/, "gamepad"],
  [/resume|cover-letter|interview|job|career|cv/, "briefcase"],
  [/student|exam|syllabus|flashcard|quiz|study/, "book"],
  [/seo|meta|sitemap|robots|canonical/, "globe"],
  [/url|link/, "link"],
  [/slug|permalink/, "tag"],
  [/email|mail/, "mail"],
  [/phone|mobile/, "phone"],
  [/caption|hashtag|tweet|thread|instagram|youtube/, "hash"],
  [/css|html|svg|tailwind/, "code"],
  [/markdown/, "doc"],
  [/case|upper|lower|title|capital/, "case"],
  [/sort|order|shuffle/, "sort"],
  [/dedupe|duplicate|unique/, "dedupe"],
  [/reverse/, "swap"],
  [/trim|whitespace|blank|space/, "eraser"],
  [/replace|find|substitut/, "wand"],
  [/lorem|placeholder|filler/, "text"],
  [/word|character|counter|readability/, "text"],
  [/percentage|percent/, "percent"],
  [/calculator/, "calc"],
  [/chart|graph|plot|margin|markup|break-even/, "chart"],
  [/format|beautif|pretty|prettify/, "wand"],
  [/validate|lint|checker|test/, "check"],
  [/generate|maker|builder|creator/, "sparkle"],
  [/water|humidity/, "water"],
  [/sun|uv-index/, "sun"],
  [/moon|night/, "moon"],
  [/flag/, "flag"],
  [/bug|error/, "bug"],
  [/gift/, "gift"],
  [/ticket/, "ticket"],
  [/cart|price|discount/, "cart"],
  [/star|rating/, "star"],
  [/music|audio|mp3|wav/, "music"],
  [/video|mp4|gif/, "video"],
  [/camera/, "camera"],
  [/mic|voice/, "mic"],
  [/bell|alert/, "bell"],
  [/map|coordinate|gps|latitude|longitude/, "map"],
  [/pin|zip/, "pin"],
  [/wifi|ip-address/, "wifi"],
  [/cpu|device|system/, "cpu"],
  [/cloud/, "cloud"],
  [/file|folder/, "file"],
  [/text|string/, "text"],
];

const CATEGORY_POOL: Record<string, string[]> = {
  all: ["grid"],
  image: ["image", "crop", "compress", "palette", "layers", "box"],
  pdf: ["pdf", "doc", "split", "merge", "stamp", "file"],
  watermark: ["stamp", "eraser", "layers", "eye", "pen"],
  student: ["graduation", "book", "clipboard", "calendar", "percent"],
  text: ["text", "case", "sort", "dedupe", "eraser", "wand"],
  converters: ["swap", "ruler", "thermometer", "scale", "hash", "braces"],
  calculators: ["calc", "percent", "money", "chart", "heart", "receipt"],
  generators: ["sparkle", "dice", "qr", "barcode", "key", "wand"],
  dev: ["code", "terminal", "braces", "regex", "table", "bug"],
  developer: ["code", "terminal", "braces", "regex", "table", "bug"],
  data: ["table", "database", "braces", "filter", "sitemap"],
  design: ["palette", "layers", "box", "ruler", "wand"],
  files: ["file", "folder", "hash", "download", "upload"],
  security: ["shield", "lock", "fingerprint", "key", "eye"],
  business: ["briefcase", "receipt", "money", "chart", "cart"],
  social: ["hash", "mail", "bell", "star", "link"],
  seo: ["globe", "sitemap", "link", "chart", "tag"],
  career: ["briefcase", "doc", "star", "clipboard"],
  cooking: ["flask", "scale", "thermometer", "water"],
  study: ["book", "graduation", "clipboard", "clock"],
  gaming: ["dice", "gamepad", "star", "ticket"],
  ciphers: ["lock", "key", "hash", "braces"],
};

const CATEGORY_HUE: Record<string, number> = {
  student: 250,
  text: 210,
  dev: 235,
  developer: 235,
  calculators: 145,
  converters: 40,
  generators: 265,
  image: 350,
  pdf: 20,
  ciphers: 220,
  data: 200,
  design: 285,
  files: 195,
  security: 0,
  business: 30,
  social: 205,
  seo: 165,
  career: 245,
  cooking: 15,
  study: 190,
  gaming: 275,
  watermark: 260,
  all: 240,
};

function normalizeSlug(slug: string): string {
  return slug.trim().toLowerCase().replace(/[_\s]+/g, "-");
}

export function resolveCategoryGlyph(category: string): string | null {
  const key = category.trim().toLowerCase();
  return CATEGORY_POOL[key]?.[0] ?? "grid";
}

export function hueFor(slug: string): number {
  let h = 0;
  for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) % 360;
  return h;
}

export function hueForCategory(category: string): number {
  return CATEGORY_HUE[category.trim().toLowerCase()] ?? 240;
}

/* Keeps the category's hue family while shifting slightly per slug so adjacent cards differ. */
export function hueForTool(slug: string, category: string): number {
  const base = hueForCategory(category);
  const delta = (hueFor(normalizeSlug(slug)) % 25) - 12; // -12..+12 deg
  return (base + delta + 360) % 360;
}

export function resolveGlyph(slug: string, category: string): string | null {
  const normalized = normalizeSlug(slug);
  for (const [re, glyph] of RULES) {
    if (re.test(normalized)) return glyph;
  }

  const pool = CATEGORY_POOL[category.trim().toLowerCase()];
  if (!pool || pool.length === 0) return null;

  return pool[hueFor(normalized) % pool.length];
}

type ToolIconProps = {
  slug: string;
  category?: string;
  icon?: string;
  size?: number;
};

type CategoryIconProps = {
  category?: string;
  id?: string;
  icon?: string;
  size?: number;
};

export function ToolIcon({ slug, category = "", icon, size = 20 }: ToolIconProps) {
  const glyph = resolveGlyph(slug, category);
  const style = {
    "--ico-h": hueForTool(slug, category),
    width: size + 16,
    height: size + 16,
  } as CSSProperties;

  return (
    <span className="tool-icon" style={style} aria-hidden="true">
      {glyph ? (
        <svg viewBox="0 0 24 24" width={size} height={size}>
          {GLYPHS[glyph]}
        </svg>
      ) : (
        <span className="tool-icon-text">{icon?.slice(0, 2) ?? "•"}</span>
      )}
    </span>
  );
}

export function CategoryIcon({ category, id, icon, size = 18 }: CategoryIconProps) {
  const key = (category ?? id ?? "").trim().toLowerCase();
  const glyph = resolveCategoryGlyph(key);
  const style = {
    "--ico-h": hueForCategory(key),
    width: size + 14,
    height: size + 14,
  } as CSSProperties;

  return (
    <span className="tool-icon tool-icon--sm" style={style} aria-hidden="true">
      {glyph ? (
        <svg viewBox="0 0 24 24" width={size} height={size}>
          {GLYPHS[glyph]}
        </svg>
      ) : (
        <span className="tool-icon-text">{icon?.slice(0, 2) ?? key.slice(0, 2).toUpperCase()}</span>
      )}
    </span>
  );
}