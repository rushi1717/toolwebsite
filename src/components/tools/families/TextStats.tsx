"use client";

import { useMemo, useState } from "react";
import { Field, Output } from "../ui";

export type StatOpId =
  | "chars" | "chars-no-spaces" | "sentences" | "paragraphs" | "lines" | "reading-time"
  | "emails" | "urls" | "hashtags" | "mentions" | "numbers" | "phones" | "whitespace" | "duplicate-words";

export type TextStatsConfig = { op: StatOpId };

const words = (s: string) => s.match(/[\p{L}\p{N}]+/gu) ?? [];
const unique = (a: string[]) => [...new Set(a)];

const RUN: Record<StatOpId, (s: string) => string> = {
  chars: (s) => `Characters: ${s.length}\nCharacters without spaces: ${s.replace(/\s/g, "").length}`,
  "chars-no-spaces": (s) => `${s.replace(/\s/g, "").length}`,
  sentences: (s) => {
    const list = s.split(/(?<=[.!?])\s+/).map((x) => x.trim()).filter(Boolean);
    const avg = list.length ? Math.round(words(s).length / list.length) : 0;
    return `Sentences: ${list.length}\nAverage words per sentence: ${avg}`;
  },
  paragraphs: (s) => {
    const list = s.split(/\n\s*\n/).filter((x) => x.trim());
    return `Paragraphs: ${list.length}\nAverage words per paragraph: ${list.length ? Math.round(words(s).length / list.length) : 0}`;
  },
  lines: (s) => {
    const l = s.split(/\r?\n/);
    return `Lines: ${l.length}\nBlank lines: ${l.filter((x) => !x.trim()).length}\nLongest line: ${Math.max(0, ...l.map((x) => x.length))}`;
  },
  "reading-time": (s) => {
    const w = words(s).length;
    return `Reading time: ${Math.max(1, Math.round(w / 200))} min\nSpeaking time: ${Math.max(1, Math.round(w / 130))} min\nWords: ${w}`;
  },
  emails: (s) => unique(s.match(/[\w.+-]+@[\w-]+\.[\w.-]+/g) ?? []).join("\n"),
  urls: (s) => unique(s.match(/https?:\/\/[^\s<>"')]+/g) ?? []).join("\n"),
  hashtags: (s) => unique(s.match(/#[\p{L}\p{N}_]+/gu) ?? []).join("\n"),
  mentions: (s) => unique(s.match(/@[\p{L}\p{N}_.]+/gu) ?? []).join("\n"),
  numbers: (s) => (s.match(/-?\d+(?:[.,]\d+)?/g) ?? []).join("\n"),
  phones: (s) => unique(s.match(/(?:\+?\d[\d\s().-]{7,}\d)/g) ?? []).map((x) => x.trim()).join("\n"),
  whitespace: (s) =>
    s
      .replace(/\u00a0/g, "⍽")
      .replace(/[\u200b-\u200d\ufeff]/g, "◊")
      .replace(/\t/g, "→\t")
      .replace(/ /g, "·"),
  "duplicate-words": (s) => {
    const counts = new Map<string, number>();
    for (const w of words(s.toLowerCase())) counts.set(w, (counts.get(w) ?? 0) + 1);
    const dupes = [...counts.entries()].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).slice(0, 100);
    return dupes.length ? dupes.map(([w, n]) => `${w}: ${n}`).join("\n") : "No repeated words.";
  },
};

export function TextStats({ config }: { config: TextStatsConfig }) {
  const [text, setText] = useState("");
  const out = useMemo(() => (text ? RUN[config.op](text) : ""), [text, config.op]);
  return (
    <div className="stack">
      <Field label="Your text">
        <textarea rows={9} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
      </Field>
      <Output value={out} rows={9} mono label="Result" />
    </div>
  );
}
