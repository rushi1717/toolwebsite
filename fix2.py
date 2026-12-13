import zipfile
from pathlib import Path

def w(p, s):
    Path(p).parent.mkdir(parents=True, exist_ok=True)
    Path(p).write_text(s, encoding="utf-8", newline="")

# ---------- 1. CipherFamily: BigInt calls, no literals ----------
w("src/components/tools/families/CipherFamily.tsx", '''"use client";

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
const B58N = BigInt(58);
const ZERO = BigInt(0);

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
  const clean = s.toUpperCase().replace(/=+$/, "").replace(/\\s/g, "");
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
  while (n > ZERO) {
    out = B58[Number(n % B58N)] + out;
    n /= B58N;
  }
  return out || "1";
};

const b58dec = (s: string) => {
  let n = ZERO;
  for (const c of s.trim()) {
    const i = B58.indexOf(c);
    if (i < 0) throw new Error("Not valid Base58.");
    n = n * B58N + BigInt(i);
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
        ? s.trim().split(/[\\s,-]+/).map((n) => ALPHA[Number(n) - 1] ?? "").join("")
        : [...s.toLowerCase()].map((ch) => (ALPHA.includes(ch) ? `${ALPHA.indexOf(ch) + 1} ` : ch)).join("").trim(),
  },
  morse: {
    label: "Morse code",
    dec: true,
    run: (s, _c, dec) =>
      dec
        ? s.trim().split(/\\s*\\/\\s*|\\s{2,}/).map((w) => w.split(" ").map((m) => REVERSE_MORSE[m] ?? "").join("")).join(" ")
        : [...s.toLowerCase()].map((ch) => (ch === " " ? "/" : MORSE[ch] ?? "")).join(" "),
  },
  binary: {
    label: "Binary bytes",
    dec: true,
    run: (s, _c, dec) =>
      dec
        ? new TextDecoder().decode(Uint8Array.from(s.trim().split(/\\s+/), (b) => parseInt(b, 2)))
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
''')

# ---------- 2. TextTransform: fix the kebab op ----------
p = Path("src/components/tools/families/TextTransform.tsx")
s = p.read_text(encoding="utf-8")
s = s.replace(
    '  kebab: { label: "kebab-case", fn: byLine(slugify)(s) },',
    '  kebab: { label: "kebab-case", fn: (s) => s.split(/\\r?\\n/).map(slugify).join("\\n") },',
)
p.write_text(s, encoding="utf-8", newline="")

# ---------- 3. ToolRenderer: full file, TOOL_COMPONENTS restored ----------
w("src/components/ToolRenderer.tsx", '''"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import { getTool } from "@/lib/tools";
import { FAMILY_COMPONENTS } from "./families";

const Loading = () => <p className="muted">Loading tool...</p>;

const TOOL_COMPONENTS: Record<string, ComponentType> = {
  "word-counter": dynamic(() => import("./tools/text").then((m) => m.WordCounter), { loading: Loading }),
  "case-converter": dynamic(() => import("./tools/text").then((m) => m.CaseConverter), { loading: Loading }),
  "remove-duplicate-lines": dynamic(() => import("./tools/text").then((m) => m.RemoveDuplicateLines), { loading: Loading }),
  "sort-lines": dynamic(() => import("./tools/text").then((m) => m.SortLines), { loading: Loading }),
  "find-replace": dynamic(() => import("./tools/text").then((m) => m.FindReplace), { loading: Loading }),
  "slug-generator": dynamic(() => import("./tools/text").then((m) => m.SlugGenerator), { loading: Loading }),
  "lorem-ipsum": dynamic(() => import("./tools/text").then((m) => m.LoremIpsum), { loading: Loading }),
  "json-formatter": dynamic(() => import("./tools/dev").then((m) => m.JsonFormatter), { loading: Loading }),
  "base64": dynamic(() => import("./tools/dev").then((m) => m.Base64Tool), { loading: Loading }),
  "url-encoder": dynamic(() => import("./tools/dev").then((m) => m.UrlEncoder), { loading: Loading }),
  "hash-generator": dynamic(() => import("./tools/dev").then((m) => m.HashGenerator), { loading: Loading }),
  "uuid-generator": dynamic(() => import("./tools/dev").then((m) => m.UuidGenerator), { loading: Loading }),
  "timestamp-converter": dynamic(() => import("./tools/dev").then((m) => m.TimestampConverter), { loading: Loading }),
  "jwt-decoder": dynamic(() => import("./tools/dev").then((m) => m.JwtDecoder), { loading: Loading }),
  "regex-tester": dynamic(() => import("./tools/dev").then((m) => m.RegexTester), { loading: Loading }),
  "percentage-calculator": dynamic(() => import("./tools/calc").then((m) => m.PercentageCalculator), { loading: Loading }),
  "age-calculator": dynamic(() => import("./tools/calc").then((m) => m.AgeCalculator), { loading: Loading }),
  "bmi-calculator": dynamic(() => import("./tools/calc").then((m) => m.BmiCalculator), { loading: Loading }),
  "emi-calculator": dynamic(() => import("./tools/calc").then((m) => m.EmiCalculator), { loading: Loading }),
  "sip-calculator": dynamic(() => import("./tools/calc").then((m) => m.SipCalculator), { loading: Loading }),
  "gst-calculator": dynamic(() => import("./tools/calc").then((m) => m.GstCalculator), { loading: Loading }),
  "unit-converter": dynamic(() => import("./tools/convert").then((m) => m.UnitConverter), { loading: Loading }),
  "color-converter": dynamic(() => import("./tools/convert").then((m) => m.ColorConverter), { loading: Loading }),
  "number-base-converter": dynamic(() => import("./tools/convert").then((m) => m.NumberBaseConverter), { loading: Loading }),
  "csv-json-converter": dynamic(() => import("./tools/convert").then((m) => m.CsvJsonConverter), { loading: Loading }),
  "password-generator": dynamic(() => import("./tools/generate").then((m) => m.PasswordGenerator), { loading: Loading }),
  "qr-code-generator": dynamic(() => import("./tools/generate").then((m) => m.QrCodeGenerator), { loading: Loading }),
  "image-resizer": dynamic(() => import("./tools/image").then((m) => m.ImageResizer), { loading: Loading }),
  "image-compressor": dynamic(() => import("./tools/image").then((m) => m.ImageCompressor), { loading: Loading }),
  "image-converter": dynamic(() => import("./tools/image").then((m) => m.ImageConverter), { loading: Loading }),
  "merge-pdf": dynamic(() => import("./tools/pdf").then((m) => m.MergePdf), { loading: Loading }),
  "images-to-pdf": dynamic(() => import("./tools/pdf").then((m) => m.ImagesToPdf), { loading: Loading }),
};

export function ToolRenderer({ slug }: { slug: string }) {
  const tool = getTool(slug);
  if (tool?.family) {
    const Engine = FAMILY_COMPONENTS[tool.family.type];
    return Engine ? <Engine config={tool.family.config as never} /> : null;
  }
  const Tool = TOOL_COMPONENTS[slug];
  return Tool ? <Tool /> : null;
}
''')

print("rewrote CipherFamily, TextTransform, ToolRenderer")