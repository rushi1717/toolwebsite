// Number formatting for results. "en-IN" gives 12,34,567 grouping; use "en-US" for 1,234,567.
export const LOCALE = "en-IN";

export const fmt = (n: number, max = 2) =>
  Number.isFinite(n) ? n.toLocaleString(LOCALE, { maximumFractionDigits: max }) : "–";
