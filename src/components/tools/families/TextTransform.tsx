"use client";

import { useMemo, useState } from "react";
import { Field, Num, Output, Sel } from "../ui";

export type TextOpId =
  | "upper" | "lower" | "title" | "sentence" | "alternate" | "inverse"
  | "reverse" | "reverseWords" | "sortLines" | "sortLinesDesc" | "sortChars"
  | "dedupeLines" | "dedupeWords" | "reverseLineOrder" | "shuffleLines"
  | "trimLines" | "stripBlankLines" | "collapseSpaces" | "stripSpaces"
  | "stripPunctuation" | "stripNumbers" | "stripDiacritics" | "stripHtml"
  | "wrap" | "unwrap" | "prefix" | "suffix" | "joinLines" | "numberLines"
  | "bulletize" | "quoteLines" | "indent" | "truncate" | "tabsToSpaces"
  | "escapeHtml" | "unescapeHtml" | "linesToCsv" | "csvToLines"
  | "padStart" | "repeat" | "kebab";

export type TextFamilyConfig = {
  ops: TextOpId[];
  defaultOp?: TextOpId;
  sep?: string;
  width?: number;
  prefix?: string;
  suffix?: string;
  inputLabel?: string;
  outputLabel?: string;
};

type Opts = { sep: string; width: number; prefix: string; suffix: string };
type Op = { label: string; needs?: ("sep" | "width" | "prefix" | "suffix")[]; fn: (s: string, o: Opts) => string };

const lines = (s: string) => s.split(/\r?\n/);
const byLine = (fn: (l: string) => string) => (s: string) => lines(s).map(fn).join("\n");
const words = (s: string) => s.match(/[\p{L}\p{N}]+/gu) ?? [];
const shuffle = <T,>(a: T[]): T[] => {
  const c = [...a];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
};
const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const BACK: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'" };
const slugify = (s: string) =>
  s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const OPS: Record<TextOpId, Op> = {
  upper: { label: "UPPER CASE", fn: (s) => s.toUpperCase() },
  lower: { label: "lower case", fn: (s) => s.toLowerCase() },
  title: { label: "Title Case", fn: (s) => s.toLowerCase().replace(/(^|[\s(–-])(\p{L})/gu, (_, a: string, b: string) => a + b.toUpperCase()) },
  sentence: { label: "Sentence case", fn: (s) => s.toLowerCase().replace(/(^\s*|[.!?]\s+)(\p{L})/gu, (_, a: string, b: string) => a + b.toUpperCase()) },
  alternate: {
    label: "aLtErNaTiNg",
    fn: (s) => {
      let i = 0;
      return [...s].map((c) => (/[a-z]/i.test(c) ? (i++ % 2 ? c.toUpperCase() : c.toLowerCase()) : c)).join("");
    },
  },
  inverse: { label: "iNVERSE cASE", fn: (s) => [...s].map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())).join("") },
  reverse: { label: "Reverse characters", fn: (s) => [...s].reverse().join("") },
  reverseWords: { label: "Reverse word order", fn: (s) => words(s).reverse().join(" ") },
  sortLines: { label: "Sort lines A to Z", fn: (s) => lines(s).sort((a, b) => a.localeCompare(b)).join("\n") },
  sortLinesDesc: { label: "Sort lines Z to A", fn: (s) => lines(s).sort((a, b) => b.localeCompare(a)).join("\n") },
  sortChars: { label: "Sort characters", fn: (s) => [...s].sort().join("") },
  dedupeLines: { label: "Remove duplicate lines", fn: (s) => [...new Set(lines(s))].join("\n") },
  dedupeWords: { label: "Remove duplicate words", fn: (s) => [...new Set(words(s))].join(" ") },
  reverseLineOrder: { label: "Reverse line order", fn: (s) => lines(s).reverse().join("\n") },
  shuffleLines: { label: "Shuffle lines", fn: (s) => shuffle(lines(s)).join("\n") },
  trimLines: { label: "Trim each line", fn: byLine((l) => l.trim()) },
  stripBlankLines: { label: "Remove blank lines", fn: (s) => lines(s).filter((l) => l.trim()).join("\n") },
  collapseSpaces: { label: "Collapse spaces", fn: (s) => s.replace(/[ \t]+/g, " ") },
  stripSpaces: { label: "Remove all spaces", fn: (s) => s.replace(/[ \t]/g, "") },
  stripPunctuation: { label: "Strip punctuation", fn: (s) => s.replace(/[\p{P}\p{S}]/gu, "") },
  stripNumbers: { label: "Strip digits", fn: (s) => s.replace(/\d/g, "") },
  stripDiacritics: { label: "Strip accents", fn: (s) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "") },
  stripHtml: { label: "Strip HTML tags", fn: (s) => s.replace(/<[^>]*>/g, "") },
  wrap: {
    label: "Wrap to width",
    needs: ["width"],
    fn: (s, o) => {
      const out: string[] = [];
      for (const para of s.split(/\n\s*\n/)) {
        let line = "";
        for (const w of para.split(/\s+/)) {
          if ((line + " " + w).trim().length > o.width) {
            out.push(line.trim());
            line = w;
          } else line += " " + w;
        }
        out.push(line.trim());
      }
      return out.join("\n");
    },
  },
  unwrap: { label: "Unwrap paragraphs", fn: (s) => s.replace(/([^\n])\n(?=[^\n])/g, "$1 ") },
  prefix: { label: "Add prefix", needs: ["prefix"], fn: (s, o) => byLine((l) => o.prefix + l)(s) },
  suffix: { label: "Add suffix", needs: ["suffix"], fn: (s, o) => byLine((l) => l + o.suffix)(s) },
  joinLines: { label: "Join lines", needs: ["sep"], fn: (s, o) => lines(s).join(o.sep) },
  numberLines: { label: "Number the lines", fn: (s) => lines(s).map((l, i) => `${i + 1}. ${l}`).join("\n") },
  bulletize: { label: "Bullet each line", fn: byLine((l) => `• ${l}`) },
  quoteLines: { label: "Quote each line", fn: byLine((l) => `> ${l}`) },
  indent: { label: "Indent each line", fn: byLine((l) => `  ${l}`) },
  truncate: { label: "Truncate to width", needs: ["width"], fn: (s, o) => (s.length > o.width ? s.slice(0, o.width).trimEnd() + "…" : s) },
  tabsToSpaces: { label: "Tabs to spaces", fn: (s) => s.replace(/\t/g, "  ") },
  escapeHtml: { label: "Escape HTML", fn: (s) => s.replace(/[&<>"']/g, (c) => ENTITIES[c]) },
  unescapeHtml: { label: "Unescape HTML", fn: (s) => s.replace(/&(amp|lt|gt|quot|#39);/g, (_, e: string) => BACK[e]) },
  linesToCsv: {
    label: "Lines to CSV row",
    needs: ["sep"],
    fn: (s, o) => lines(s).map((l) => (l.includes(o.sep) || /["\n]/.test(l) ? `"${l.replace(/"/g, '""')}"` : l)).join(o.sep),
  },
  csvToLines: {
    label: "CSV row to lines",
    needs: ["sep"],
    fn: (s, o) => s.split(o.sep).map((c) => c.trim().replace(/^"|"$/g, "").replace(/""/g, '"')).join("\n"),
  },
  padStart: { label: "Pad start with zeros", needs: ["width"], fn: (s, o) => s.padStart(o.width, "0") },
  repeat: { label: "Repeat", needs: ["width"], fn: (s, o) => s.repeat(Math.max(1, Math.min(50, o.width))) },
  kebab: { label: "kebab-case", fn: (s) => s.split(/\r?\n/).map(slugify).join("\n") },
};

export function TextTransform({ config }: { config: TextFamilyConfig }) {
  const [text, setText] = useState("");
  const [op, setOp] = useState<TextOpId>(config.defaultOp ?? config.ops[0]);
  const [sep, setSep] = useState(config.sep ?? ", ");
  const [width, setWidth] = useState(String(config.width ?? 80));
  const [prefix, setPrefix] = useState(config.prefix ?? "");
  const [suffix, setSuffix] = useState(config.suffix ?? "");

  const spec = OPS[op];
  const needs = spec.needs ?? [];
  const safeWidth = Math.max(1, Math.min(100000, Math.floor(Number(width)) || 1));

  const out = useMemo(
    () => (text ? spec.fn(text, { sep, width: safeWidth, prefix, suffix }) : ""),
    [text, spec, sep, safeWidth, prefix, suffix],
  );

  return (
    <div className="stack">
      <Field label={config.inputLabel ?? "Your text"}>
        <textarea rows={9} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
      </Field>
      {(config.ops.length > 1 || needs.length > 0) && (
        <div className="row">
          {config.ops.length > 1 && (
            <Sel label="Operation" value={op} onChange={(v) => setOp(v as TextOpId)} options={config.ops.map((o): [string, string] => [o, OPS[o].label])} />
          )}
          {needs.includes("sep") && <Field label="Separator"><input value={sep} onChange={(e) => setSep(e.target.value)} /></Field>}
          {needs.includes("width") && <Num label="Width" value={width} onChange={setWidth} min={1} step={1} />}
          {needs.includes("prefix") && <Field label="Prefix"><input value={prefix} onChange={(e) => setPrefix(e.target.value)} /></Field>}
          {needs.includes("suffix") && <Field label="Suffix"><input value={suffix} onChange={(e) => setSuffix(e.target.value)} /></Field>}
        </div>
      )}
      <Output value={out} rows={9} label={config.outputLabel ?? "Result"} />
    </div>
  );
}
