"use client";

import { useMemo, useState } from "react";
import { fmt } from "@/lib/format";
import { Check, CopyBtn, ErrorNote, Field, Btn, Output, Sel, Seg, num } from "./ui";

const UNITS: Record<string, { label: string; units: Record<string, number> }> = {
  length: { label: "Length", units: { Millimeter: 0.001, Centimeter: 0.01, Meter: 1, Kilometer: 1000, Inch: 0.0254, Foot: 0.3048, Yard: 0.9144, Mile: 1609.344 } },
  weight: { label: "Weight", units: { Milligram: 1e-6, Gram: 0.001, Kilogram: 1, Tonne: 1000, Ounce: 0.028349523125, Pound: 0.45359237, Stone: 6.35029318 } },
  volume: { label: "Volume", units: { Milliliter: 0.001, Liter: 1, "Teaspoon (US)": 0.00492892159375, "Tablespoon (US)": 0.01478676478125, "Cup (US)": 0.2365882365, "Gallon (US)": 3.785411784 } },
  area: { label: "Area", units: { "Square meter": 1, "Square kilometer": 1e6, Hectare: 1e4, "Square foot": 0.09290304, "Square yard": 0.83612736, Acre: 4046.8564224 } },
  speed: { label: "Speed", units: { "Meter/second": 1, "Kilometer/hour": 1 / 3.6, "Mile/hour": 0.44704, Knot: 1852 / 3600 } },
  temperature: { label: "Temperature", units: { Celsius: 1, Fahrenheit: 1, Kelvin: 1 } },
};
const toC = (v: number, u: string) => (u === "Celsius" ? v : u === "Fahrenheit" ? ((v - 32) * 5) / 9 : v - 273.15);
const fromC = (c: number, u: string) => (u === "Celsius" ? c : u === "Fahrenheit" ? (c * 9) / 5 + 32 : c + 273.15);

export function UnitConverter() {
  const [cat, setCat] = useState("length");
  const names = Object.keys(UNITS[cat].units);
  const [from, setFrom] = useState("Meter");
  const [to, setTo] = useState("Foot");
  const [val, setVal] = useState("1");
  const pick = (c: string) => {
    const n = Object.keys(UNITS[c].units);
    setCat(c); setFrom(n[0]); setTo(n[1]);
  };
  const v = num(val);
  const res = !Number.isFinite(v) ? NaN : cat === "temperature" ? fromC(toC(v, from), to) : (v * UNITS[cat].units[from]) / UNITS[cat].units[to];
  const opts = names.map((n): [string, string] => [n, n]);
  return (
    <div className="stack">
      <Sel label="Type" value={cat} onChange={pick} options={Object.entries(UNITS).map(([k, x]): [string, string] => [k, x.label])} />
      <div className="convrow">
        <Field label="Value"><input type="number" inputMode="decimal" step="any" value={val} onChange={(e) => setVal(e.target.value)} /></Field>
        <Sel label="From" value={from} onChange={setFrom} options={opts} />
        <Btn ghost onClick={() => { setFrom(to); setTo(from); }}>Swap</Btn>
        <Sel label="To" value={to} onChange={setTo} options={opts} />
      </div>
      {Number.isFinite(res) && (
        <p className="big-result">{fmt(v, 8)} {from} = {fmt(res, 8)} {to}</p>
      )}
    </div>
  );
}

type RGB = [number, number, number];
function hslToRgb(h: number, s: number, l: number): RGB {
  h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0), f(8), f(4)].map((x) => Math.round(x * 255)) as RGB;
}
function rgbToHsl([r, g, b]: RGB): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  if (d === 0) return [0, 0, Math.round(l * 100)];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [Math.round(((h * 60) + 360) % 360), Math.round(s * 100), Math.round(l * 100)];
}
function parseColor(input: string): RGB | null {
  const s = input.trim().toLowerCase();
  let m = s.match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/);
  if (m) {
    const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join("") : m[1];
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;
  }
  m = s.match(/^rgb\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})\s*\)$/);
  if (m) {
    const v = m.slice(1, 4).map(Number);
    return v.every((x) => x <= 255) ? (v as RGB) : null;
  }
  m = s.match(/^hsl\(\s*(-?[\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%\s*\)$/);
  if (m && Number(m[2]) <= 100 && Number(m[3]) <= 100) return hslToRgb(Number(m[1]), Number(m[2]), Number(m[3]));
  return null;
}
const hex2 = (n: number) => n.toString(16).padStart(2, "0");

export function ColorConverter() {
  const [t, setT] = useState("#2f4aa8");
  const rgb = parseColor(t);
  const hex = rgb ? `#${rgb.map(hex2).join("")}` : "";
  const rows: [string, string][] = rgb
    ? [["HEX", hex], ["RGB", `rgb(${rgb.join(", ")})`], ["HSL", `hsl(${rgbToHsl(rgb)[0]}, ${rgbToHsl(rgb)[1]}%, ${rgbToHsl(rgb)[2]}%)`]]
    : [];
  return (
    <div className="stack">
      <div className="convrow">
        <Field label="Color" hint="Type a HEX, rgb() or hsl() value, or use the picker.">
          <input className="mono" type="text" value={t} onChange={(e) => setT(e.target.value)} spellCheck={false} />
        </Field>
        <Field label="Picker">
          <input type="color" className="picker" value={hex || "#000000"} onChange={(e) => setT(e.target.value)} />
        </Field>
      </div>
      {t.trim() && !rgb && <ErrorNote>That color format is not recognised. Try #2f4aa8, rgb(47, 74, 168) or hsl(226, 56%, 42%).</ErrorNote>}
      {rgb && (
        <>
          <div className="swatch" style={{ background: hex }} aria-label={`Preview of ${hex}`} />
          {rows.map(([k, v]) => (
            <div className="kv" key={k}><span className="kv-key">{k}</span><code className="kv-val">{v}</code><CopyBtn text={v} /></div>
          ))}
        </>
      )}
    </div>
  );
}

const DIGITS = "0123456789abcdefghijklmnopqrstuvwxyz";
function parseBig(input: string, base: number): bigint | null {
  let s = input.trim().toLowerCase().replace(/[\s_]/g, "");
  const neg = s.startsWith("-");
  if (neg) s = s.slice(1);
  if ((base === 16 && s.startsWith("0x")) || (base === 2 && s.startsWith("0b")) || (base === 8 && s.startsWith("0o"))) s = s.slice(2);
  if (!s) return null;
  let acc = BigInt(0);
  const B = BigInt(base);
  for (const c of s) {
    const d = DIGITS.indexOf(c);
    if (d < 0 || d >= base) return null;
    acc = acc * B + BigInt(d);
  }
  return neg ? -acc : acc;
}

export function NumberBaseConverter() {
  const [t, setT] = useState("255");
  const [base, setBase] = useState("10");
  const v = useMemo(() => parseBig(t, Number(base)), [t, base]);
  const rows: [string, number][] = [["Binary (2)", 2], ["Octal (8)", 8], ["Decimal (10)", 10], ["Hexadecimal (16)", 16], ["Base 36", 36]];
  return (
    <div className="stack">
      <div className="cols">
        <Field label="Number"><input className="mono" type="text" value={t} onChange={(e) => setT(e.target.value)} spellCheck={false} /></Field>
        <Sel label="Convert from base" value={base} onChange={setBase} options={Array.from({ length: 35 }, (_, i): [string, string] => [String(i + 2), String(i + 2)])} />
      </div>
      {t.trim() && v === null && <ErrorNote>That number has a digit that is not valid in base {base}.</ErrorNote>}
      {v !== null && rows.map(([k, b]) => {
        const s = v.toString(b);
        return <div className="kv" key={k}><span className="kv-key">{k}</span><code className="kv-val">{s}</code><CopyBtn text={s} /></div>;
      })}
    </div>
  );
}

function parseCsv(s: string, d: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], f = "", q = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (c === '"') { if (s[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c;
    } else if (c === '"') q = true;
    else if (c === d) { row.push(f); f = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && s[i + 1] === "\n") i++;
      row.push(f); rows.push(row); row = []; f = "";
    } else f += c;
  }
  if (f !== "" || row.length) { row.push(f); rows.push(row); }
  return rows.filter((r) => r.some((x) => x !== ""));
}

export function CsvJsonConverter() {
  const [mode, setMode] = useState<"c2j" | "j2c">("c2j");
  const [t, setT] = useState("");
  const [delim, setDelim] = useState(",");
  const [header, setHeader] = useState(true);
  const r = useMemo(() => {
    if (!t.trim()) return { out: "", err: "" };
    try {
      if (mode === "c2j") {
        const rows = parseCsv(t, delim);
        if (!header) return { out: JSON.stringify(rows, null, 2), err: "" };
        const [keys, ...rest] = rows;
        return { out: JSON.stringify(rest.map((r) => Object.fromEntries(keys.map((k, i) => [k, r[i] ?? ""]))), null, 2), err: "" };
      }
      const data = JSON.parse(t);
      if (!Array.isArray(data)) throw new Error("The JSON must be an array of objects or an array of arrays.");
      const esc = (x: unknown) => {
        const s = x == null ? "" : typeof x === "object" ? JSON.stringify(x) : String(x);
        return s.includes(delim) || /["\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
      };
      if (data.every((x) => Array.isArray(x))) return { out: data.map((r) => r.map(esc).join(delim)).join("\n"), err: "" };
      const cols = Array.from(new Set(data.flatMap((x) => (x && typeof x === "object" ? Object.keys(x) : []))));
      const lines = [cols.map(esc).join(delim), ...data.map((x) => cols.map((c) => esc((x as Record<string, unknown>)?.[c])).join(delim))];
      return { out: lines.join("\n"), err: "" };
    } catch (e) {
      return { out: "", err: (e as Error).message };
    }
  }, [t, mode, delim, header]);
  return (
    <div className="stack">
      <div className="row">
        <Seg label="Direction" value={mode} onChange={setMode} options={[["c2j", "CSV to JSON"], ["j2c", "JSON to CSV"]]} />
        <Sel label="Delimiter" value={delim} onChange={setDelim} options={[[",", "Comma"], [";", "Semicolon"], ["\t", "Tab"]]} />
        {mode === "c2j" && <Check label="First row is a header" checked={header} onChange={setHeader} />}
      </div>
      <Field label={mode === "c2j" ? "CSV" : "JSON"}>
        <textarea className="mono" rows={9} value={t} onChange={(e) => setT(e.target.value)} spellCheck={false} />
      </Field>
      {r.err && <ErrorNote>{r.err}</ErrorNote>}
      <Output value={r.out} rows={9} mono label={mode === "c2j" ? "JSON" : "CSV"} />
    </div>
  );
}
