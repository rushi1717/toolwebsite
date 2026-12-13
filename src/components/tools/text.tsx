"use client";

import { useEffect, useMemo, useState } from "react";
import { Btn, Check, ErrorNote, Field, Num, Output, Sel, Stat, Stats } from "./ui";

export function WordCounter() {
  const [t, setT] = useState("");
  const s = useMemo(() => {
    const trimmed = t.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    return {
      words,
      chars: t.length,
      noSpaces: t.replace(/\s/g, "").length,
      sentences: (t.match(/[^.!?]+[.!?]*/g) ?? []).filter((x) => /[\p{L}\p{N}]/u.test(x)).length,
      paragraphs: t.split(/\n\s*\n/).filter((x) => x.trim()).length,
      minutes: words ? Math.max(1, Math.round(words / 200)) : 0,
    };
  }, [t]);
  return (
    <div className="stack">
      <Field label="Your text">
        <textarea rows={10} value={t} onChange={(e) => setT(e.target.value)} placeholder="Type or paste text here" />
      </Field>
      <Stats>
        <Stat label="Words" value={s.words} />
        <Stat label="Characters" value={s.chars} />
        <Stat label="Characters without spaces" value={s.noSpaces} />
        <Stat label="Sentences" value={s.sentences} />
        <Stat label="Paragraphs" value={s.paragraphs} />
        <Stat label="Reading time" value={`${s.minutes} min`} />
      </Stats>
    </div>
  );
}

const words = (s: string) => s.match(/[\p{L}\p{N}]+/gu) ?? [];
const CASES: [string, (s: string) => string][] = [
  ["UPPER CASE", (s) => s.toUpperCase()],
  ["lower case", (s) => s.toLowerCase()],
  ["Title Case", (s) => s.toLowerCase().replace(/(^|[\s(\-])(\p{L})/gu, (_, a: string, b: string) => a + b.toUpperCase())],
  ["Sentence case", (s) => s.toLowerCase().replace(/(^\s*|[.!?]\s+)(\p{L})/gu, (_, a: string, b: string) => a + b.toUpperCase())],
  ["camelCase", (s) => words(s).map((w, i) => { const l = w.toLowerCase(); return i ? l[0].toUpperCase() + l.slice(1) : l; }).join("")],
  ["snake_case", (s) => words(s).map((w) => w.toLowerCase()).join("_")],
  ["kebab-case", (s) => words(s).map((w) => w.toLowerCase()).join("-")],
];

export function CaseConverter() {
  const [t, setT] = useState("");
  const [mode, setMode] = useState(0);
  return (
    <div className="stack">
      <Field label="Your text">
        <textarea rows={7} value={t} onChange={(e) => setT(e.target.value)} placeholder="Type or paste text here" />
      </Field>
      <div className="row">
        {CASES.map(([label], i) => (
          <button key={label} type="button" className="btn ghost sm" aria-pressed={mode === i} onClick={() => setMode(i)}>{label}</button>
        ))}
      </div>
      <Output value={t ? CASES[mode][1](t) : ""} rows={7} />
    </div>
  );
}

export function RemoveDuplicateLines() {
  const [t, setT] = useState("");
  const [ci, setCi] = useState(false);
  const [trim, setTrim] = useState(true);
  const [empty, setEmpty] = useState(true);
  const { out, removed } = useMemo(() => {
    const lines = t ? t.split(/\r?\n/) : [];
    const seen = new Set<string>();
    const res: string[] = [];
    for (const raw of lines) {
      const l = trim ? raw.trim() : raw;
      if (empty && !l.trim()) continue;
      const k = ci ? l.toLowerCase() : l;
      if (seen.has(k)) continue;
      seen.add(k);
      res.push(l);
    }
    return { out: res.join("\n"), removed: lines.length - res.length };
  }, [t, ci, trim, empty]);
  return (
    <div className="stack">
      <Field label="Your lines">
        <textarea rows={9} value={t} onChange={(e) => setT(e.target.value)} placeholder="One item per line" />
      </Field>
      <div className="row">
        <Check label="Ignore upper/lower case" checked={ci} onChange={setCi} />
        <Check label="Trim spaces around lines" checked={trim} onChange={setTrim} />
        <Check label="Remove empty lines" checked={empty} onChange={setEmpty} />
      </div>
      <Output value={out} rows={9} label={`Result (${removed} line${removed === 1 ? "" : "s"} removed)`} />
    </div>
  );
}

const SORTS: [string, string][] = [
  ["az", "A to Z"], ["za", "Z to A"], ["num-asc", "Numbers, smallest first"],
  ["num-desc", "Numbers, largest first"], ["length", "Shortest line first"], ["reverse", "Reverse the order"],
];

export function SortLines() {
  const [t, setT] = useState("");
  const [mode, setMode] = useState("az");
  const [empty, setEmpty] = useState(true);
  const out = useMemo(() => {
    let l = t ? t.split(/\r?\n/) : [];
    if (empty) l = l.filter((x) => x.trim());
    const cmp = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
    const n = (s: string) => { const v = parseFloat(s); return Number.isNaN(v) ? Infinity : v; };
    if (mode === "az") l.sort(cmp);
    else if (mode === "za") l.sort((a, b) => cmp(b, a));
    else if (mode === "num-asc") l.sort((a, b) => n(a) - n(b));
    else if (mode === "num-desc") l.sort((a, b) => (n(b) === Infinity ? -1 : n(a) === Infinity ? 1 : n(b) - n(a)));
    else if (mode === "length") l.sort((a, b) => a.length - b.length);
    else l.reverse();
    return l.join("\n");
  }, [t, mode, empty]);
  return (
    <div className="stack">
      <Field label="Your lines">
        <textarea rows={9} value={t} onChange={(e) => setT(e.target.value)} placeholder="One item per line" />
      </Field>
      <div className="row">
        <Sel label="Sort" value={mode} onChange={setMode} options={SORTS} />
        <Check label="Remove empty lines" checked={empty} onChange={setEmpty} />
      </div>
      <Output value={out} rows={9} />
    </div>
  );
}

export function FindReplace() {
  const [t, setT] = useState("");
  const [find, setFind] = useState("");
  const [rep, setRep] = useState("");
  const [cs, setCs] = useState(false);
  const [rx, setRx] = useState(false);
  const r = useMemo(() => {
    if (!find) return { out: t, count: 0, err: "" };
    try {
      const src = rx ? find : find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const re = new RegExp(src, "g" + (cs ? "" : "i"));
      const count = (t.match(re) ?? []).length;
      return { out: t.replace(re, rx ? rep : rep.replace(/\$/g, "$$$$")), count, err: "" };
    } catch (e) {
      return { out: t, count: 0, err: (e as Error).message };
    }
  }, [t, find, rep, cs, rx]);
  return (
    <div className="stack">
      <Field label="Your text">
        <textarea rows={8} value={t} onChange={(e) => setT(e.target.value)} placeholder="Type or paste text here" />
      </Field>
      <div className="cols">
        <Field label="Find"><input type="text" value={find} onChange={(e) => setFind(e.target.value)} /></Field>
        <Field label="Replace with" hint={rx ? "Use $1, $2 to insert captured groups." : undefined}>
          <input type="text" value={rep} onChange={(e) => setRep(e.target.value)} />
        </Field>
      </div>
      <div className="row">
        <Check label="Match case" checked={cs} onChange={setCs} />
        <Check label="Regular expression" checked={rx} onChange={setRx} />
      </div>
      {r.err && <ErrorNote>{r.err}</ErrorNote>}
      <Output value={r.out} rows={8} label={find && !r.err ? `Result (${r.count} replacement${r.count === 1 ? "" : "s"})` : "Result"} />
    </div>
  );
}

const slugify = (s: string, sep: string) =>
  s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, sep).replace(/^[-_]+|[-_]+$/g, "");

export function SlugGenerator() {
  const [t, setT] = useState("");
  const [sep, setSep] = useState("-");
  const out = t.split(/\r?\n/).map((l) => slugify(l, sep)).join("\n");
  return (
    <div className="stack">
      <Field label="Title or text" hint="Each line becomes its own slug.">
        <textarea rows={4} value={t} onChange={(e) => setT(e.target.value)} placeholder="10 Easy Ways to Save Money in 2026!" />
      </Field>
      <Sel label="Separator" value={sep} onChange={setSep} options={[["-", "Hyphen (my-page)"], ["_", "Underscore (my_page)"]]} />
      <Output value={out} rows={4} label="Slug" />
    </div>
  );
}

const WORDS = "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum".split(" ");
const LEAD = "Lorem ipsum dolor sit amet, consectetur adipiscing elit.";
const rw = () => WORDS[Math.floor(Math.random() * WORDS.length)];
const sentence = () => {
  const w = Array.from({ length: 8 + Math.floor(Math.random() * 10) }, rw);
  w[0] = w[0][0].toUpperCase() + w[0].slice(1);
  return w.join(" ") + ".";
};
const paragraph = () => Array.from({ length: 3 + Math.floor(Math.random() * 4) }, sentence).join(" ");

function lorem(unit: string, count: number, start: boolean) {
  if (unit === "words") return [...(start ? LEAD.toLowerCase().replace(/[.,]/g, "").split(" ") : []), ...Array.from({ length: count }, rw)].slice(0, count).join(" ");
  if (unit === "sentences") {
    const s = Array.from({ length: count }, sentence);
    if (start && s.length) s[0] = LEAD;
    return s.join(" ");
  }
  const p = Array.from({ length: count }, paragraph);
  if (start && p.length) p[0] = LEAD + " " + p[0];
  return p.join("\n\n");
}

export function LoremIpsum() {
  const [unit, setUnit] = useState("paragraphs");
  const [count, setCount] = useState("3");
  const [start, setStart] = useState(true);
  const [nonce, setNonce] = useState(0);
  const [out, setOut] = useState("");
  useEffect(() => {
    const n = Math.min(100, Math.max(1, Math.floor(Number(count) || 1)));
    setOut(lorem(unit, n, start));
  }, [unit, count, start, nonce]);
  return (
    <div className="stack">
      <div className="row">
        <Num label="How many" value={count} onChange={setCount} min={1} step={1} />
        <Sel label="Unit" value={unit} onChange={setUnit} options={[["paragraphs", "Paragraphs"], ["sentences", "Sentences"], ["words", "Words"]]} />
      </div>
      <div className="row">
        <Check label='Start with "Lorem ipsum"' checked={start} onChange={setStart} />
        <Btn onClick={() => setNonce((n) => n + 1)}>Generate again</Btn>
      </div>
      <Output value={out} rows={12} />
    </div>
  );
}
