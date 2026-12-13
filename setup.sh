#!/usr/bin/env bash
set -euo pipefail

PY=$(command -v python3 || command -v python || true)
[ -n "$PY" ] || { echo "python3 is required"; exit 1; }
[ -f src/lib/tools.ts ] || { echo "Run this from the repo root"; exit 1; }

mkdir -p src/lib src/components/families src/components/tools/families

cat > src/lib/families.ts <<'FILE'
export type FamilyType = "text" | "unit" | "cipher";

/** Use `type` aliases for configs, never `interface` — interfaces are not assignable to Record<string, unknown>. */
export interface FamilyRef {
  type: FamilyType;
  config: Record<string, unknown>;
}
FILE

cat > src/components/tools/families/TextTransform.tsx <<'FILE'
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
  kebab: { label: "kebab-case", fn: byLine(slugify)(s) },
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
FILE

cat > src/components/tools/families/CipherFamily.tsx <<'FILE'
"use client";

import { useMemo, useState } from "react";
import { ErrorNote, Field, Num, Output, Seg } from "../ui";

export type CipherId = "rot" | "atbash" | "a1z26" | "morse" | "binary" | "hex" | "base32" | "base58" | "vigenere" | "railfence" | "reverse";

export type CipherFamilyConfig = { ops: CipherId[]; defaultOp?: CipherId };

const ALPHA = "abcdefghijklmnopqrstuvwxyz";
const MORSE: Record<string, string> = {
  a: ".-", b: "-...", c: "-.-.", d: "-..", e: ".", f: "..-.", g: "--.", h: "....", i: "..", j: ".---",
  k: "-.-", l: ".-..", m: "--", n: "-.", o: "---", p: ".--.", q: "--.-", r: ".-.", s: "...", t: "-",
  u: "..-", v: "...-", w: ".--", x: "-..-", y: "-.--", z: "--..", "0": "-----", "1": ".----", "2": "..---",
  "3": "...--", "4": "....-", "5": ".....", "6": "-....", "7": "--...", "8": "---..", "9": "----.",
};
const REVERSE_MORSE: Record<string, string> = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

const rot = (s: string, n: number) =>
  s.replace(/[a-z]/gi, (c) => {
    const base = c <= "Z" ? 65 : 97;
    return String.fromCharCode(((c.charCodeAt(0) - base + ((n % 26) + 26)) % 26) + base);
  });

const b32enc = (s: string) => {
  const bytes = new TextEncoder().encode(s);
  let bits = 0;
  let val = 0;
  let out = "";
  for (const b of bytes) {
    val = (val << 8) | b;
    bits += 8;
    while (bits >= 5) {
      out += B32[(val >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += B32[(val << (5 - bits)) & 31];
  while (out.length % 8) out += "=";
  return out;
};

const b32dec = (s: string) => {
  const clean = s.toUpperCase().replace(/=+$/, "").replace(/\s/g, "");
  let bits = 0;
  let val = 0;
  const out: number[] = [];
  for (const c of clean) {
    const i = B32.indexOf(c);
    if (i < 0) throw new Error("Not valid Base32.");
    val = (val << 5) | i;
    bits += 5;
    if (bits >= 8) {
      out.push((val >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return new TextDecoder().decode(Uint8Array.from(out));
};

const b58enc = (s: string) => {
  const hex = [...new TextEncoder().encode(s)].map((b) => b.toString(16).padStart(2, "0")).join("");
  let n = BigInt("0x" + (hex || "0"));
  let out = "";
  while (n > 0n) {
    out = B58[Number(n % 58n)] + out;
    n /= 58n;
  }
  return out || "1";
};

const b58dec = (s: string) => {
  let n = 0n;
  for (const c of s.trim()) {
    const i = B58.indexOf(c);
    if (i < 0) throw new Error("Not valid Base58.");
    n = n * 58n + BigInt(i);
  }
  let hex = n.toString(16);
  if (hex.length % 2) hex = "0" + hex;
  return new TextDecoder().decode(Uint8Array.from(hex.match(/../g) ?? [], (h) => parseInt(h, 16)));
};

const vigenere = (s: string, key: string, dec: boolean) => {
  const k = key.toLowerCase().replace(/[^a-z]/g, "");
  if (!k) throw new Error("Enter a key made of letters.");
  let i = 0;
  return s.replace(/[a-z]/gi, (c) => {
    const base = c <= "Z" ? 65 : 97;
    const shift = k.charCodeAt(i++ % k.length) - 97;
    return String.fromCharCode(((c.charCodeAt(0) - base + (dec ? -shift : shift) + 26) % 26) + base);
  });
};

const rail = (s: string, n: number, dec: boolean) => {
  if (n < 2) return s;
  const rows = Array.from({ length: n }, () => [] as string[]);
  const idx: number[] = [];
  let r = 0;
  let dir = 1;
  for (let i = 0; i < s.length; i++) {
    idx.push(r);
    r += dir;
    if (r === 0 || r === n - 1) dir *= -1;
  }
  if (!dec) {
    for (let i = 0; i < s.length; i++) rows[idx[i]].push(s[i]);
    return rows.flat().join("");
  }
  const counts = rows.map((_, i) => idx.filter((x) => x === i).length);
  const filled: string[][] = [];
  let p = 0;
  for (const c of counts) {
    filled.push(s.slice(p, p + c).split(""));
    p += c;
  }
  return idx.map((i) => filled[i].shift() ?? "").join("");
};

type Ctx = { shift: number; key: string; rails: number };
const OPS: Record<CipherId, { label: string; dec?: boolean; run: (s: string, c: Ctx, dec: boolean) => string }> = {
  rot: { label: "ROT-N", dec: true, run: (s, c, dec) => rot(s, dec ? -c.shift : c.shift) },
  atbash: {
    label: "Atbash",
    run: (s) =>
      s.replace(/[a-z]/gi, (ch) => {
        const base = ch <= "Z" ? 65 : 97;
        return String.fromCharCode(25 - (ch.charCodeAt(0) - base) + base);
      }),
  },
  a1z26: {
    label: "A1Z26",
    dec: true,
    run: (s, _c, dec) =>
      dec
        ? s.trim().split(/[\s,-]+/).map((n) => ALPHA[Number(n) - 1] ?? "").join("")
        : [...s.toLowerCase()].map((ch) => (ALPHA.includes(ch) ? `${ALPHA.indexOf(ch) + 1} ` : ch)).join("").trim(),
  },
  morse: {
    label: "Morse code",
    dec: true,
    run: (s, _c, dec) =>
      dec
        ? s.trim().split(/\s*\/\s*|\s{2,}/).map((w) => w.split(" ").map((m) => REVERSE_MORSE[m] ?? "").join("")).join(" ")
        : [...s.toLowerCase()].map((ch) => (ch === " " ? "/" : MORSE[ch] ?? "")).join(" "),
  },
  binary: {
    label: "Binary bytes",
    dec: true,
    run: (s, _c, dec) =>
      dec
        ? new TextDecoder().decode(Uint8Array.from(s.trim().split(/\s+/), (b) => parseInt(b, 2)))
        : [...new TextEncoder().encode(s)].map((b) => b.toString(2).padStart(8, "0")).join(" "),
  },
  hex: {
    label: "Hex bytes",
    dec: true,
    run: (s, _c, dec) =>
      dec
        ? new TextDecoder().decode(Uint8Array.from(s.replace(/[^0-9a-f]/gi, "").match(/.{2}/g) ?? [], (h) => parseInt(h, 16)))
        : [...new TextEncoder().encode(s)].map((b) => b.toString(16).padStart(2, "0")).join(" "),
  },
  base32: { label: "Base32", dec: true, run: (s, _c, dec) => (dec ? b32dec(s) : b32enc(s)) },
  base58: { label: "Base58", dec: true, run: (s, _c, dec) => (dec ? b58dec(s) : b58enc(s)) },
  vigenere: { label: "Vigenere", dec: true, run: (s, c, dec) => vigenere(s, c.key, dec) },
  railfence: { label: "Rail fence", dec: true, run: (s, c, dec) => rail(s, c.rails, dec) },
  reverse: { label: "Reverse text", run: (s) => [...s].reverse().join("") },
};

export function CipherFamily({ config }: { config: CipherFamilyConfig }) {
  const [text, setText] = useState("");
  const [op, setOp] = useState<CipherId>(config.defaultOp ?? config.ops[0]);
  const [dir, setDir] = useState<"encode" | "decode">("encode");
  const [shift, setShift] = useState("13");
  const [key, setKey] = useState("");
  const [rails, setRails] = useState("3");

  const spec = OPS[op];
  const dec = Boolean(spec.dec) && dir === "decode";

  const r = useMemo(() => {
    if (!text) return { out: "", err: "" };
    try {
      const ctx = { shift: Number(shift) || 0, key, rails: Math.max(2, Math.floor(Number(rails)) || 2) };
      return { out: spec.run(text, ctx, dec), err: "" };
    } catch (e) {
      return { out: "", err: (e as Error).message };
    }
  }, [text, spec, shift, key, rails, dec]);

  return (
    <div className="stack">
      {config.ops.length > 1 && (
        <Seg label="Method" value={op} onChange={(v) => setOp(v as CipherId)} options={config.ops.map((o): [CipherId, string] => [o, OPS[o].label])} />
      )}
      {spec.dec && <Seg label="Direction" value={dir} onChange={setDir} options={[["encode", "Encode"], ["decode", "Decode"]]} />}
      {op === "rot" && <Num label="Shift" value={shift} onChange={setShift} min={1} step={1} />}
      {op === "vigenere" && <Field label="Key"><input value={key} onChange={(e) => setKey(e.target.value)} /></Field>}
      {op === "railfence" && <Num label="Rails" value={rails} onChange={setRails} min={2} step={1} />}
      <Field label="Input">
        <textarea className="mono" rows={7} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
      </Field>
      {r.err && <ErrorNote>{r.err}</ErrorNote>}
      <Output value={r.out} rows={7} mono label="Result" />
    </div>
  );
}
FILE

cat > src/lib/units.ts <<'FILE'
export type UnitFamily = {
  units: Record<string, number>;
  defaultFrom: string;
  defaultTo: string;
  temperature?: boolean;
  fuel?: boolean;
  decimals?: number;
};

export const LENGTH: Record<string, number> = {
  Millimeter: 0.001, Centimeter: 0.01, Meter: 1, Kilometer: 1000,
  Inch: 0.0254, Foot: 0.3048, Yard: 0.9144, Mile: 1609.344, "Nautical mile": 1852,
};

export const MASS: Record<string, number> = {
  Milligram: 1e-6, Gram: 0.001, Kilogram: 1, Tonne: 1000,
  Ounce: 0.028349523125, Pound: 0.45359237, Stone: 6.35029318,
};

export const VOLUME: Record<string, number> = {
  Milliliter: 0.001, Liter: 1, "Teaspoon (US)": 0.00492892159375, "Tablespoon (US)": 0.01478676478125,
  "Fluid ounce (US)": 0.0295735295625, "Cup (US)": 0.2365882365, "Pint (US)": 0.473176473,
  "Quart (US)": 0.946352946, "Gallon (US)": 3.785411784, "Gallon (UK)": 4.54609,
};

export const AREA: Record<string, number> = {
  "Square millimeter": 1e-6, "Square centimeter": 1e-4, "Square meter": 1, Hectare: 1e4,
  "Square kilometer": 1e6, "Square inch": 0.00064516, "Square foot": 0.09290304,
  "Square yard": 0.83612736, Acre: 4046.8564224,
};

export const SPEED: Record<string, number> = {
  "Meter/second": 1, "Kilometer/hour": 1 / 3.6, "Mile/hour": 0.44704, "Foot/second": 0.3048, Knot: 1852 / 3600,
};

export const TEMPERATURE: Record<string, number> = { Celsius: 1, Fahrenheit: 1, Kelvin: 1 };

export const PRESSURE: Record<string, number> = {
  Pascal: 1, Kilopascal: 1000, Bar: 100000, PSI: 6894.757293168, Atmosphere: 101325, Torr: 133.322368421,
};

export const ENERGY: Record<string, number> = {
  Joule: 1, Kilojoule: 1000, Calorie: 4.184, Kilocalorie: 4184, "Watt-hour": 3600,
  "Kilowatt-hour": 3.6e6, BTU: 1055.05585262,
};

export const POWER: Record<string, number> = {
  Watt: 1, Kilowatt: 1000, Megawatt: 1e6, "Horsepower (mechanical)": 745.6998715823, "Horsepower (metric)": 735.49875,
};

export const FORCE: Record<string, number> = {
  Newton: 1, Kilonewton: 1000, Dyne: 1e-5, "Pound-force": 4.4482216152605, "Kilogram-force": 9.80665,
};

export const TORQUE: Record<string, number> = {
  "Newton meter": 1, "Foot-pound": 1.3558179483314, "Inch-pound": 0.11298482902762, "Kilogram-force meter": 9.80665,
};

export const ANGLE: Record<string, number> = {
  Degree: 1, Radian: 57.29577951308232, Gradian: 0.9, Arcminute: 1 / 60, Arcsecond: 1 / 3600, Turn: 360,
};

export const DATA: Record<string, number> = {
  Bit: 0.125, Byte: 1, Kilobyte: 1000, Kibibyte: 1024, Megabyte: 1e6, Mebibyte: 1048576,
  Gigabyte: 1e9, Gibibyte: 1073741824, Terabyte: 1e12, Tebibyte: 1099511627776,
};

export const FREQUENCY: Record<string, number> = {
  Hertz: 1, Kilohertz: 1000, Megahertz: 1e6, Gigahertz: 1e9, RPM: 1 / 60,
};

export const COOKING_VOLUME: Record<string, number> = {
  Milliliter: 1, Liter: 1000, Teaspoon: 5, Tablespoon: 15, "Cup (US)": 236.5882365, "Fluid ounce (US)": 29.5735295625,
};

export const COOKING_WEIGHT: Record<string, number> = {
  Gram: 1, Kilogram: 1000, Ounce: 28.349523125, Pound: 453.59237,
  "Cup of flour": 120, "Cup of sugar": 200, "Cup of butter": 227,
};

export const TYPOGRAPHY: Record<string, number> = {
  Pixel: 1, Point: 1.3333333, Pica: 16, Inch: 96, Centimeter: 37.795275591, Millimeter: 3.7795275591,
};

/** Base is kilometres per litre; "Liters per 100 km" is reciprocal and handled in the engine. */
export const FUEL: Record<string, number> = {
  "Miles per gallon (US)": 0.4251437075, "Miles per gallon (UK)": 0.3540061899,
  "Kilometers per liter": 1, "Liters per 100 km": 1,
};
FILE

cat > src/components/tools/families/UnitConvert.tsx <<'FILE'
"use client";

import { useState } from "react";
import { fmt } from "@/lib/format";
import type { UnitFamily } from "@/lib/units";
import { Btn, CopyBtn, Field, Sel } from "../ui";

const toCelsius = (v: number, u: string) => (u === "Celsius" ? v : u === "Fahrenheit" ? ((v - 32) * 5) / 9 : v - 273.15);
const fromCelsius = (c: number, u: string) => (u === "Celsius" ? c : u === "Fahrenheit" ? (c * 9) / 5 + 32 : c + 273.15);

export function UnitConvert({ config }: { config: UnitFamily }) {
  const [from, setFrom] = useState(config.defaultFrom);
  const [to, setTo] = useState(config.defaultTo);
  const [raw, setRaw] = useState("1");

  const names = Object.keys(config.units);
  const opts: [string, string][] = names.map((u) => [u, u]);
  const value = raw.trim() === "" ? NaN : Number(raw);

  const result = (() => {
    if (!Number.isFinite(value)) return NaN;
    if (config.temperature) return fromCelsius(toCelsius(value, from), to);
    if (config.fuel) {
      const perLitre = from === "Liters per 100 km" ? 100 / value : value * config.units[from];
      return to === "Liters per 100 km" ? 100 / perLitre : perLitre / config.units[to];
    }
    return (value * config.units[from]) / config.units[to];
  })();

  const digits = config.decimals ?? 8;
  const text = Number.isFinite(result) ? `${fmt(value, digits)} ${from} = ${fmt(result, digits)} ${to}` : "";

  return (
    <div className="stack">
      <div className="convrow">
        <Field label="Value">
          <input type="number" inputMode="decimal" step="any" value={raw} onChange={(e) => setRaw(e.target.value)} />
        </Field>
        <Sel label="From" value={from} onChange={setFrom} options={opts} />
        <Btn ghost onClick={() => { setFrom(to); setTo(from); }}>Swap</Btn>
        <Sel label="To" value={to} onChange={setTo} options={opts} />
      </div>
      {text && (
        <div className="row">
          <p className="big-result">{text}</p>
          <CopyBtn text={text} />
        </div>
      )}
      <div className="row">
        {names.filter((u) => u !== from).slice(0, 6).map((u) => (
          <Btn key={u} ghost small onClick={() => setTo(u)}>{from} to {u}</Btn>
        ))}
      </div>
    </div>
  );
}
FILE

cat > src/components/families/index.ts <<'FILE'
import dynamic from "next/dynamic";
import type { ComponentType } from "react";

const Loading = () => null;

export const FAMILY_COMPONENTS: Record<string, ComponentType<{ config: never }>> = {
  text: dynamic(() => import("@/components/tools/families/TextTransform").then((m) => m.TextTransform), { loading: Loading }),
  unit: dynamic(() => import("@/components/tools/families/UnitConvert").then((m) => m.UnitConvert), { loading: Loading }),
  cipher: dynamic(() => import("@/components/tools/families/CipherFamily").then((m) => m.CipherFamily), { loading: Loading }),
};
FILE

cat > src/lib/tools.text.ts <<'FILE'
import type { Tool } from "./tools";
import type { TextFamilyConfig } from "@/components/tools/families/TextTransform";

const tt = (slug: string, name: string, icon: string, desc: string, keywords: string[], config: TextFamilyConfig): Tool => ({
  slug, name, category: "text", icon, desc, keywords, family: { type: "text", config },
});

export const TEXT_TOOLS: Tool[] = [
  tt("uppercase-converter", "Uppercase Converter", "AA", "Turn any text into capital letters.", ["uppercase", "caps"], { ops: ["upper"] }),
  tt("lowercase-converter", "Lowercase Converter", "aa", "Turn any text into small letters.", ["lowercase"], { ops: ["lower"] }),
  tt("title-case-converter", "Title Case Converter", "Tc", "Capitalise the first letter of every word.", ["title case", "headline"], { ops: ["title"] }),
  tt("sentence-case-converter", "Sentence Case Converter", "Sc", "Capitalise only the start of each sentence.", ["sentence case"], { ops: ["sentence"] }),
  tt("alternating-case", "Alternating Case", "aA", "Flip every other letter between upper and lower case.", ["alternating", "spongebob"], { ops: ["alternate"] }),
  tt("inverse-case", "Inverse Case", "iC", "Swap the case of every letter.", ["swap case"], { ops: ["inverse"] }),
  tt("reverse-text", "Reverse Text", "Rv", "Write text backwards, character by character.", ["reverse", "backwards"], { ops: ["reverse"] }),
  tt("reverse-word-order", "Reverse Word Order", "Wo", "Flip the order of the words in a sentence.", ["reverse words"], { ops: ["reverseWords"] }),
  tt("sort-lines-az", "Sort Lines A to Z", "Az", "Sort a list alphabetically.", ["sort", "alphabetical"], { ops: ["sortLines"] }),
  tt("sort-lines-za", "Sort Lines Z to A", "Za", "Sort a list in reverse alphabetical order.", ["descending"], { ops: ["sortLinesDesc"] }),
  tt("sort-characters", "Sort Characters", "Sc", "Sort every character in the text.", ["sort characters"], { ops: ["sortChars"] }),
  tt("remove-duplicate-lines", "Remove Duplicate Lines", "x2", "Delete repeated lines and keep the first of each.", ["dedupe", "unique"], { ops: ["dedupeLines"] }),
  tt("remove-duplicate-words", "Remove Duplicate Words", "xw", "Delete repeated words from the text.", ["dedupe words"], { ops: ["dedupeWords"] }),
  tt("reverse-line-order", "Reverse Line Order", "Rl", "Put the last line first.", ["reverse lines"], { ops: ["reverseLineOrder"] }),
  tt("shuffle-lines", "Shuffle Lines", "Sh", "Randomise the order of a list.", ["shuffle"], { ops: ["shuffleLines"] }),
  tt("trim-lines", "Trim Lines", "Tr", "Remove spaces from the start and end of every line.", ["trim", "whitespace"], { ops: ["trimLines"] }),
  tt("remove-blank-lines", "Remove Blank Lines", "Bl", "Delete empty lines from a list.", ["blank lines"], { ops: ["stripBlankLines"] }),
  tt("collapse-spaces", "Collapse Spaces", "Cs", "Turn runs of spaces into a single space.", ["whitespace"], { ops: ["collapseSpaces"] }),
  tt("remove-all-spaces", "Remove All Spaces", "Ns", "Delete every space and tab.", ["remove spaces"], { ops: ["stripSpaces"] }),
  tt("strip-punctuation", "Strip Punctuation", "Pu", "Remove punctuation marks from the text.", ["punctuation"], { ops: ["stripPunctuation"] }),
  tt("strip-digits", "Strip Digits", "Dg", "Remove every number from the text.", ["digits"], { ops: ["stripNumbers"] }),
  tt("strip-accents", "Strip Accents", "Ac", "Replace accented letters with plain ones.", ["accents", "diacritics"], { ops: ["stripDiacritics"] }),
  tt("strip-html-tags", "Strip HTML Tags", "Ht", "Keep the words and drop the markup.", ["html", "tags"], { ops: ["stripHtml"] }),
  tt("text-wrapping", "Text Wrapper", "Wr", "Wrap text to a column width, or unwrap paragraphs.", ["wrap", "columns"], { ops: ["wrap", "unwrap"], width: 80 }),
  tt("add-prefix", "Add Prefix to Lines", "Px", "Put the same text at the start of every line.", ["prefix"], { ops: ["prefix"], prefix: "- " }),
  tt("add-suffix", "Add Suffix to Lines", "Sx", "Put the same text at the end of every line.", ["suffix"], { ops: ["suffix"], suffix: "," }),
  tt("join-lines", "Join Lines", "Jl", "Merge every line into one, with a separator you choose.", ["join"], { ops: ["joinLines"] }),
  tt("number-lines", "Number the Lines", "Nl", "Add a running number to each line.", ["numbering"], { ops: ["numberLines"] }),
  tt("bullet-list", "Bullet List Maker", "Bu", "Put a bullet in front of every line.", ["bullets"], { ops: ["bulletize"] }),
  tt("quote-lines", "Quote Lines", "Ql", "Add a Markdown quote marker to every line.", ["quote", "markdown"], { ops: ["quoteLines"] }),
  tt("indent-lines", "Indent Lines", "In", "Indent every line by two spaces.", ["indent"], { ops: ["indent"] }),
  tt("truncate-text", "Truncate Text", "Tt", "Cut the text to a set length with an ellipsis.", ["truncate", "shorten"], { ops: ["truncate"], width: 160 }),
  tt("tabs-to-spaces", "Tabs to Spaces", "Ts", "Replace tab characters with spaces.", ["tabs"], { ops: ["tabsToSpaces"] }),
  tt("escape-html", "Escape HTML", "Eh", "Make text safe to paste into HTML.", ["escape", "entities"], { ops: ["escapeHtml"] }),
  tt("unescape-html", "Unescape HTML", "Uh", "Turn HTML entities back into characters.", ["unescape"], { ops: ["unescapeHtml"] }),
  tt("lines-to-csv", "Lines to CSV Row", "Lc", "Join lines with a separator, quoting as needed.", ["csv", "delimiter"], { ops: ["linesToCsv"], sep: "," }),
  tt("csv-row-to-lines", "CSV Row to Lines", "Cl", "Split a CSV row back into separate lines.", ["csv", "split"], { ops: ["csvToLines"], sep: "," }),
  tt("pad-with-zeros", "Pad With Zeros", "Pz", "Left-pad numbers to a fixed width.", ["padding", "zeros"], { ops: ["padStart"], width: 4 }),
  tt("repeat-text", "Repeat Text", "Rp", "Repeat the text a chosen number of times.", ["repeat"], { ops: ["repeat"], width: 3 }),
  tt("slug-generator", "Slug Generator", "Sl", "Turn each line into a clean URL slug.", ["slug", "url"], { ops: ["kebab"] }),
];
FILE

cat > src/lib/tools.units.ts <<'FILE'
import type { Tool } from "./tools";
import type { UnitFamily } from "./units";
import {
  ANGLE, AREA, COOKING_VOLUME, COOKING_WEIGHT, DATA, ENERGY, FORCE, FREQUENCY, FUEL,
  LENGTH, MASS, POWER, PRESSURE, SPEED, TEMPERATURE, TORQUE, TYPOGRAPHY, VOLUME,
} from "./units";

const ut = (slug: string, name: string, icon: string, desc: string, keywords: string[], config: UnitFamily): Tool => ({
  slug, name, category: "converters", icon, desc, keywords, family: { type: "unit", config },
});

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const pairs = (table: Record<string, number>, list: [string, string][]): Tool[] =>
  list.map(([a, b]) =>
    ut(
      `${slugify(a)}-to-${slugify(b)}`,
      `${a} to ${b}`,
      "Uc",
      `Convert ${a.toLowerCase()} to ${b.toLowerCase()} instantly in your browser.`,
      [`${a.toLowerCase()} to ${b.toLowerCase()}`, `${slugify(a)} in ${slugify(b)}`],
      { units: table, defaultFrom: a, defaultTo: b },
    ),
  );

export const UNIT_TOOLS: Tool[] = [
  ut("length-converter", "Length Converter", "Ln", "Convert between millimetres, inches, feet, metres and miles.", ["length", "distance"], { units: LENGTH, defaultFrom: "Centimeter", defaultTo: "Inch" }),
  ut("weight-converter", "Weight Converter", "Wt", "Convert between grams, ounces, pounds and kilograms.", ["weight", "mass"], { units: MASS, defaultFrom: "Kilogram", defaultTo: "Pound" }),
  ut("volume-converter", "Volume Converter", "Vo", "Convert litres, cups, pints and gallons.", ["volume", "capacity"], { units: VOLUME, defaultFrom: "Liter", defaultTo: "Cup (US)" }),
  ut("area-converter", "Area Converter", "Ar", "Convert square metres, square feet and acres.", ["area", "land"], { units: AREA, defaultFrom: "Square meter", defaultTo: "Square foot" }),
  ut("speed-converter", "Speed Converter", "Sp", "Convert km/h, mph, knots and metres per second.", ["speed", "velocity"], { units: SPEED, defaultFrom: "Kilometer/hour", defaultTo: "Mile/hour" }),
  ut("temperature-converter", "Temperature Converter", "Tp", "Convert Celsius, Fahrenheit and Kelvin.", ["temperature", "celsius", "fahrenheit"], { units: TEMPERATURE, defaultFrom: "Celsius", defaultTo: "Fahrenheit", temperature: true, decimals: 2 }),
  ut("pressure-converter", "Pressure Converter", "Pr", "Convert pascals, bar, PSI and atmospheres.", ["pressure", "psi"], { units: PRESSURE, defaultFrom: "Bar", defaultTo: "PSI", decimals: 4 }),
  ut("energy-converter", "Energy Converter", "En", "Convert joules, calories and kilowatt hours.", ["energy", "calories"], { units: ENERGY, defaultFrom: "Kilojoule", defaultTo: "Kilocalorie" }),
  ut("power-converter", "Power Converter", "Pw", "Convert watts, kilowatts and horsepower.", ["power", "horsepower"], { units: POWER, defaultFrom: "Kilowatt", defaultTo: "Horsepower (mechanical)" }),
  ut("force-converter", "Force Converter", "Fc", "Convert newtons, pound-force and kilogram-force.", ["force", "newton"], { units: FORCE, defaultFrom: "Newton", defaultTo: "Pound-force" }),
  ut("torque-converter", "Torque Converter", "Tq", "Convert newton metres, foot-pounds and inch-pounds.", ["torque"], { units: TORQUE, defaultFrom: "Newton meter", defaultTo: "Foot-pound" }),
  ut("angle-converter", "Angle Converter", "An", "Convert degrees, radians and gradians.", ["angle", "radians"], { units: ANGLE, defaultFrom: "Degree", defaultTo: "Radian" }),
  ut("data-storage-converter", "Data Storage Converter", "Db", "Convert bits, bytes, megabytes and gibibytes.", ["data", "bytes"], { units: DATA, defaultFrom: "Megabyte", defaultTo: "Mebibyte", decimals: 4 }),
  ut("frequency-converter", "Frequency Converter", "Fr", "Convert hertz, kilohertz, megahertz and RPM.", ["frequency", "hertz"], { units: FREQUENCY, defaultFrom: "Hertz", defaultTo: "Kilohertz" }),
  ut("cooking-volume-converter", "Cooking Volume Converter", "Cv", "Convert teaspoons, tablespoons, cups and millilitres.", ["cooking", "recipe"], { units: COOKING_VOLUME, defaultFrom: "Cup (US)", defaultTo: "Milliliter", decimals: 2 }),
  ut("cooking-weight-converter", "Cooking Weight Converter", "Cw", "Convert cups of flour, sugar or butter into grams.", ["baking", "grams"], { units: COOKING_WEIGHT, defaultFrom: "Cup of flour", defaultTo: "Gram", decimals: 1 }),
  ut("typography-converter", "Typography Converter", "Ty", "Convert pixels, points, picas and millimetres.", ["pt to px", "typography"], { units: TYPOGRAPHY, defaultFrom: "Point", defaultTo: "Pixel", decimals: 3 }),
  ut("fuel-economy-converter", "Fuel Economy Converter", "Fe", "Convert MPG, km per litre and litres per 100 km.", ["mpg", "fuel"], { units: FUEL, defaultFrom: "Miles per gallon (US)", defaultTo: "Liters per 100 km", fuel: true, decimals: 2 }),
  ut("unit-converter", "All-in-One Unit Converter", "Un", "Pick any measurement type and convert it.", ["units", "convert"], { units: LENGTH, defaultFrom: "Meter", defaultTo: "Foot" }),

  ...pairs(LENGTH, [["Centimeter", "Inch"], ["Inch", "Centimeter"], ["Meter", "Foot"], ["Foot", "Meter"], ["Kilometer", "Mile"], ["Mile", "Kilometer"], ["Millimeter", "Inch"]]),
  ...pairs(MASS, [["Kilogram", "Pound"], ["Pound", "Kilogram"], ["Gram", "Ounce"], ["Ounce", "Gram"], ["Stone", "Kilogram"], ["Tonne", "Kilogram"]]),
  ...pairs(VOLUME, [["Liter", "Gallon (US)"], ["Gallon (US)", "Liter"], ["Cup (US)", "Milliliter"], ["Tablespoon (US)", "Milliliter"], ["Teaspoon (US)", "Milliliter"]]),
  ...pairs(AREA, [["Square meter", "Square foot"], ["Square foot", "Square meter"], ["Acre", "Square meter"], ["Hectare", "Acre"]]),
  ...pairs(SPEED, [["Kilometer/hour", "Mile/hour"], ["Mile/hour", "Kilometer/hour"], ["Knot", "Kilometer/hour"], ["Meter/second", "Kilometer/hour"]]),
  ...pairs(TEMPERATURE, [["Celsius", "Fahrenheit"], ["Fahrenheit", "Celsius"], ["Celsius", "Kelvin"], ["Kelvin", "Celsius"]]),
  ...pairs(DATA, [["Megabyte", "Gigabyte"], ["Gigabyte", "Megabyte"], ["Mebibyte", "Megabyte"], ["Terabyte", "Gigabyte"]]),
  ...pairs(PRESSURE, [["Bar", "PSI"], ["PSI", "Bar"], ["Atmosphere", "PSI"]]),
  ...pairs(ENERGY, [["Kilocalorie", "Kilojoule"], ["Kilojoule", "Kilocalorie"]]),
  ...pairs(POWER, [["Kilowatt", "Horsepower (mechanical)"], ["Horsepower (mechanical)", "Kilowatt"]]),
  ...pairs(ANGLE, [["Degree", "Radian"], ["Radian", "Degree"]]),
  ...pairs(TYPOGRAPHY, [["Pixel", "Point"], ["Point", "Pixel"], ["Centimeter", "Pixel"]]),
];
FILE

cat > src/lib/tools.ciphers.ts <<'FILE'
import type { Tool } from "./tools";
import type { CipherFamilyConfig } from "@/components/tools/families/CipherFamily";

const ct = (slug: string, name: string, icon: string, desc: string, keywords: string[], config: CipherFamilyConfig): Tool => ({
  slug, name, category: "ciphers", icon, desc, keywords, family: { type: "cipher", config },
});

export const CIPHER_TOOLS: Tool[] = [
  ct("rot13", "ROT13 Converter", "R13", "Shift every letter 13 places, both ways.", ["rot13", "caesar"], { ops: ["rot"], defaultOp: "rot" }),
  ct("rot-n-cipher", "ROT-N Cipher", "Rn", "Shift letters by any amount you choose.", ["caesar", "shift"], { ops: ["rot"] }),
  ct("atbash-cipher", "Atbash Cipher", "Ab", "Swap each letter for its mirror in the alphabet.", ["atbash"], { ops: ["atbash"] }),
  ct("a1z26-cipher", "A1Z26 Cipher", "Az", "Turn letters into numbers and back.", ["a1z26", "numbers"], { ops: ["a1z26"] }),
  ct("morse-code", "Morse Code Translator", "Mo", "Translate text to Morse code and back.", ["morse"], { ops: ["morse"] }),
  ct("binary-text", "Text to Binary", "Bn", "Convert text to 8-bit binary and back.", ["binary"], { ops: ["binary"] }),
  ct("hex-text", "Text to Hex", "Hx", "Convert text to hex bytes and back.", ["hex"], { ops: ["hex"] }),
  ct("base32-encoder", "Base32 Encoder", "B32", "Encode or decode Base32 text.", ["base32"], { ops: ["base32"] }),
  ct("base58-encoder", "Base58 Encoder", "B58", "Encode or decode Base58 text.", ["base58"], { ops: ["base58"] }),
  ct("vigenere-cipher", "Vigenere Cipher", "Vg", "Encrypt or decrypt with a keyword.", ["vigenere"], { ops: ["vigenere"] }),
  ct("rail-fence-cipher", "Rail Fence Cipher", "Rf", "Encode or decode a rail fence transposition.", ["rail fence"], { ops: ["railfence"] }),
  ct("reverse-cipher", "Reverse Text Cipher", "Rv", "Reverse the text as a simple cipher.", ["reverse"], { ops: ["reverse"] }),
  ct("cipher-toolbox", "Cipher Toolbox", "Cb", "Every classic cipher in one place.", ["cipher", "encode"], { ops: ["rot", "atbash", "a1z26", "morse", "binary", "hex", "base32", "base58", "vigenere", "railfence"] }),
];
FILE

# ---- patch existing files ----
"$PY" - <<'PY'
from pathlib import Path

def edit(path, fn):
    p = Path(path)
    s = p.read_text(encoding="utf-8")
    p.write_text(fn(s), encoding="utf-8")

def tools(s):
    a = 'export type CategoryId = "text" | "developer" | "calculators" | "converters" | "generators" | "image" | "pdf";'
    assert a in s, "CategoryId line not found"
    s = s.replace(a, 'export type CategoryId = "text" | "developer" | "calculators" | "converters" | "generators" | "image" | "pdf" | "ciphers";')

    b = '  { id: "pdf", name: "PDF", blurb: "Combine and create PDF files.", icon: "Pd" },'
    assert b in s, "PDF category line not found"
    s = s.replace(b, b + '\n  { id: "ciphers", name: "Ciphers", blurb: "Encode, decode and decode classic ciphers.", icon: "Cp" },')

    c = '  keywords: string[];\n'
    assert c in s, "keywords field not found"
    s = s.replace(c, c + '  family?: FamilyRef;\n  content?: { intro: string; formula?: string; example?: string; faq?: [string, string][] };\n', 1)

    d = 'const ALL: Tool[] = [\n'
    assert d in s, "ALL array not found"
    s = s.replace(d, d + '  ...TEXT_TOOLS,\n  ...UNIT_TOOLS,\n  ...CIPHER_TOOLS,\n', 1)

    head = 'import type { FamilyRef } from "./families";\nimport { TEXT_TOOLS } from "./tools.text";\nimport { UNIT_TOOLS } from "./tools.units";\nimport { CIPHER_TOOLS } from "./tools.ciphers";\n\n'
    return head + s

def renderer(s):
    a = '"use client";\n'
    assert a in s, "use client not found"
    s = s.replace(a, a + '\nimport { getTool } from "@/lib/tools";\nimport { FAMILY_COMPONENTS } from "./families";\n', 1)

    i = s.index("export function ToolRenderer")
    return s[:i] + '''export function ToolRenderer({ slug }: { slug: string }) {
  const tool = getTool(slug);
  if (tool?.family) {
    const Engine = FAMILY_COMPONENTS[tool.family.type];
    return Engine ? <Engine config={tool.family.config as never} /> : null;
  }
  const Tool = TOOL_COMPONENTS[slug];
  return Tool ? <Tool /> : null;
}
'''

def page(s):
    a = '      </section>\n      <p className="privacy-note">'
    assert a in s, "panel section not found"
    block = '''      </section>
      {tool.content && (
        <section className="tool-copy">
          <p>{tool.content.intro}</p>
          {tool.content.formula && <p><code>{tool.content.formula}</code></p>}
          {tool.content.example && <p className="muted">{tool.content.example}</p>}
          {tool.content.faq?.map(([q, a]) => (
            <details key={q}><summary>{q}</summary><p>{a}</p></details>
          ))}
        </section>
      )}
      <p className="privacy-note">'''
    return s.replace(a, block, 1)

edit("src/lib/tools.ts", tools)
edit("src/components/ToolRenderer.tsx", renderer)
edit("src/app/[slug]/page.tsx", page)
print("patched 3 files")
PY

# ---- zip ----
"$PY" - <<'PY'
import zipfile
from pathlib import Path

files = [
    "src/lib/families.ts", "src/lib/units.ts", "src/lib/tools.text.ts",
    "src/lib/tools.units.ts", "src/lib/tools.ciphers.ts",
    "src/components/families/index.ts",
    "src/components/tools/families/TextTransform.tsx",
    "src/components/tools/families/CipherFamily.tsx",
    "src/components/tools/families/UnitConvert.tsx",
    "src/lib/tools.ts", "src/components/ToolRenderer.tsx", "src/app/[slug]/page.tsx",
]
out = Path("family-tools.zip")
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    for f in files:
        z.write(f, f)
print(f"{out} -> {len(files)} files, {out.stat().st_size} bytes")
PY

npm run typecheck
echo
echo "Done. family-tools.zip is at the repo root."
echo "Next: npm run build"