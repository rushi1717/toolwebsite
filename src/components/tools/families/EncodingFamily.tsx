"use client";

import { useMemo, useState } from "react";
import { ErrorNote, Field, Output, Seg } from "../ui";

export type EncOpId =
  | "hex" | "binary" | "octal" | "ascii" | "unicode-escape" | "code-points" | "html" | "inspect";

export type EncodingFamilyConfig = { ops: EncOpId[]; defaultOp?: EncOpId };

const bytes = (s: string) => [...new TextEncoder().encode(s)];
const ENT: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const BACK: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'" };

const RUN: Record<EncOpId, (s: string, dec: boolean) => string> = {
  hex: (s, dec) =>
    dec
      ? new TextDecoder().decode(Uint8Array.from(s.replace(/[^0-9a-f]/gi, "").match(/.{2}/g) ?? [], (h) => parseInt(h, 16)))
      : bytes(s).map((b) => b.toString(16).padStart(2, "0")).join(" "),
  binary: (s, dec) =>
    dec
      ? new TextDecoder().decode(Uint8Array.from(s.trim().split(/\s+/).filter(Boolean), (b) => parseInt(b, 2)))
      : bytes(s).map((b) => b.toString(2).padStart(8, "0")).join(" "),
  octal: (s, dec) =>
    dec
      ? new TextDecoder().decode(Uint8Array.from(s.trim().split(/\s+/).filter(Boolean), (b) => parseInt(b, 8)))
      : bytes(s).map((b) => b.toString(8).padStart(3, "0")).join(" "),
  ascii: (s, dec) =>
    dec
      ? String.fromCharCode(...s.trim().split(/[\s,]+/).filter(Boolean).map((n) => Number(n) & 255))
      : bytes(s).join(" "),
  "unicode-escape": (s, dec) =>
    dec
      ? s.replace(/\\u\{?([0-9a-fA-F]{1,6})\}?/g, (_, h: string) => String.fromCodePoint(parseInt(h, 16)))
      : [...s].map((c) => (c.codePointAt(0) ?? 0) > 126 ? `\\u${(c.codePointAt(0) ?? 0).toString(16).padStart(4, "0")}` : c).join(""),
  "code-points": (s, dec) =>
    dec
      ? s.trim().split(/[\s,]+/).filter(Boolean).map((h) => String.fromCodePoint(parseInt(h.replace(/^U\+/i, ""), 16))).join("")
      : [...s].map((c) => `U+${(c.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, "0")}`).join(" "),
  html: (s, dec) =>
    dec ? s.replace(/&(amp|lt|gt|quot|#39);/g, (_, e: string) => BACK[e]) : s.replace(/[&<>"']/g, (c) => ENT[c]),
  inspect: (s) =>
    [...s]
      .map((c) => {
        const cp = c.codePointAt(0) ?? 0;
        return `${JSON.stringify(c)}\tU+${cp.toString(16).toUpperCase().padStart(4, "0")}\tUTF-8 ${bytes(c).join(" ")}`;
      })
      .join("\n"),
};

const LABELS: Record<EncOpId, string> = {
  hex: "Hex bytes", binary: "Binary bytes", octal: "Octal bytes", ascii: "ASCII codes",
  "unicode-escape": "Unicode escape", "code-points": "Code points", html: "HTML entities", inspect: "Inspect characters",
};

export function EncodingFamily({ config }: { config: EncodingFamilyConfig }) {
  const [text, setText] = useState("");
  const [dir, setDir] = useState<"encode" | "decode">("encode");
  const op = config.defaultOp ?? config.ops[0];
  const reversible = op !== "inspect";
  const r = useMemo(() => {
    if (!text) return { out: "", err: "" };
    try {
      return { out: RUN[op](text, reversible && dir === "decode"), err: "" };
    } catch {
      return { out: "", err: "That input could not be decoded." };
    }
  }, [text, op, dir, reversible]);

  return (
    <div className="stack">
      {reversible && <Seg label="Direction" value={dir} onChange={setDir} options={[["encode", "Encode"], ["decode", "Decode"]]} />}
      <Field label={`${LABELS[op]} input`}>
        <textarea className="mono" rows={7} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
      </Field>
      {r.err && <ErrorNote>{r.err}</ErrorNote>}
      <Output value={r.out} rows={9} mono label="Result" />
    </div>
  );
}
