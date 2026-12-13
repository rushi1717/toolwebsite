"use client";

import { useMemo, useState } from "react";
import { CopyBtn, Field, Output } from "../ui";

export type CareerOpId = "ats-match" | "bullet-score" | "cliche" | "pronouns" | "length";
export type CareerFamilyConfig = { op: CareerOpId };

const CLICHES = ["team player", "hard working", "hard-working", "go-getter", "think outside the box", "results-driven", "self-starter", "detail-oriented", "dynamic", "synergy", "passionate", "leverage", "hit the ground running", "wear many hats"];
const VERBS = ["led", "built", "shipped", "designed", "launched", "reduced", "increased", "automated", "migrated", "owned", "scaled", "cut", "delivered", "improved"];

export function CareerFamily({ config }: { config: CareerFamilyConfig }) {
  const [text, setText] = useState("");
  const [jd, setJd] = useState("");

  const out = useMemo(() => {
    const lower = text.toLowerCase();
    if (config.op === "ats-match") {
      const keywords = [...new Set((jd.toLowerCase().match(/[a-z][a-z+#.]{2,}/g) ?? []).filter((w) => w.length > 3))];
      const hits = keywords.filter((k) => lower.includes(k));
      const miss = keywords.filter((k) => !lower.includes(k));
      const score = keywords.length ? Math.round((hits.length / keywords.length) * 100) : 0;
      return `Keyword match: ${score}%\nMatched: ${hits.length} of ${keywords.length}\n\nMissing:\n${miss.slice(0, 40).join(", ") || "none"}`;
    }
    if (config.op === "bullet-score") {
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      const scored = lines.map((l) => {
        let s = 0;
        if (VERBS.some((v) => l.toLowerCase().startsWith(v))) s += 40;
        if (/\d/.test(l)) s += 40;
        if (l.length >= 40 && l.length <= 180) s += 20;
        return `${s}\t${l.slice(0, 70)}`;
      });
      return scored.join("\n");
    }
    if (config.op === "cliche") {
      const found = CLICHES.filter((c) => lower.includes(c));
      return found.length ? `Clichés found:\n${found.join("\n")}` : "No clichés found.";
    }
    if (config.op === "pronouns") {
      const count = (w: string) => (lower.match(new RegExp(`\\b${w}\\b`, "g")) ?? []).length;
      const i = count("i") + count("my") + count("me");
      const we = count("we") + count("our") + count("us");
      return `First person: ${i}\nPlural: ${we}\n${i > we * 3 ? "Leans heavily first-person" : we > i * 3 ? "Leans heavily plural" : "Balanced"}`;
    }
    const words = (text.match(/\S+/g) ?? []).length;
    return `Words: ${words}\nSkim time: ${Math.max(1, Math.round(words / 200))} min\n${words > 450 ? "Longer than most recruiters read" : "Reasonable length"}`;
  }, [text, jd, config.op]);

  return (
    <div className="stack">
      <Field label={config.op === "ats-match" ? "Resume text" : "Text"}>
        <textarea rows={8} value={text} onChange={(e) => setText(e.target.value)} />
      </Field>
      {config.op === "ats-match" && (
        <Field label="Job description">
          <textarea rows={6} value={jd} onChange={(e) => setJd(e.target.value)} />
        </Field>
      )}
      <div className="row"><CopyBtn text={out} /></div>
      <Output value={out} rows={10} mono label="Result" />
    </div>
  );
}
