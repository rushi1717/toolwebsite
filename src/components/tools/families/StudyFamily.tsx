"use client";

import { useMemo, useState } from "react";
import { ErrorNote, Field, Num, Output } from "../ui";

export type StudyOpId = "gpa" | "weighted-grade" | "grade-needed" | "score-to-grade" | "curve" | "final-grade";

export type StudyFamilyConfig = { op: StudyOpId };

const letter = (p: number) => (p >= 90 ? "A" : p >= 80 ? "B" : p >= 70 ? "C" : p >= 60 ? "D" : "F");

const RUN: Record<StudyOpId, (a: string, b: string, list: string) => string> = {
  gpa: (_a, _b, list) => {
    const grades = list.split(/[\s,]+/).filter(Boolean).map(Number);
    if (!grades.length || grades.some((g) => !Number.isFinite(g) || g < 0 || g > 4)) return "Enter GPA values from 0 to 4, separated by commas.";
    const avg = grades.reduce((x, y) => x + y, 0) / grades.length;
    return `GPA: ${avg.toFixed(3)}\nCredits counted: ${grades.length}`;
  },
  "weighted-grade": (_a, _b, list) => {
    let sum = 0;
    let weight = 0;
    for (const line of list.split(/\r?\n/)) {
      const [score, w] = line.split(/[,:\s]+/).map(Number);
      if (Number.isFinite(score) && Number.isFinite(w)) {
        sum += score * w;
        weight += w;
      }
    }
    return weight ? `Weighted grade: ${(sum / weight).toFixed(2)}%\nLetter: ${letter(sum / weight)}` : "Use one score, weight pair per line.";
  },
  "grade-needed": (current, weight, target) => {
    const c = Number(current);
    const w = Number(weight);
    const t = Number(target);
    if (![c, w, t].every(Number.isFinite) || w <= 0 || w >= 100) return "Enter current %, final weight % and target %.";
    const need = (t - c * (1 - w / 100)) / (w / 100);
    return `Score needed on the final: ${need.toFixed(2)}%\n${need > 100 ? "Above 100, not reachable" : need < 0 ? "Already secured" : "Reachable"}`;
  },
  "score-to-grade": (score) => {
    const s = Number(score);
    if (!Number.isFinite(s)) return "";
    return `${s}% = ${letter(s)}`;
  },
  curve: (score, points) => {
    const s = Number(score);
    const p = Number(points);
    if (!Number.isFinite(s) || !Number.isFinite(p)) return "";
    return `Curved score: ${Math.min(100, s + p).toFixed(1)}%\nLetter: ${letter(Math.min(100, s + p))}`;
  },
  "final-grade": (_a, _b, list) => {
    const parts = list.split(/\r?\n/).map((l) => l.split(/[,:\s]+/).map(Number)).filter((x) => x.length >= 2 && x.every(Number.isFinite));
    const total = parts.reduce((acc, [s, w]) => acc + s * w, 0);
    const weight = parts.reduce((acc, [, w]) => acc + w, 0);
    return weight ? `Current grade: ${(total / weight).toFixed(2)}%\nWeight so far: ${weight}%` : "Use score, weight per line.";
  },
};

const LABELS: Record<StudyOpId, [string, string, string | null]> = {
  gpa: ["", "", "GPA values, comma separated"],
  "weighted-grade": ["", "", "score, weight per line"],
  "grade-needed": ["Current %", "Final weight %", "Target %"],
  "score-to-grade": ["Score %", "", null],
  curve: ["Score %", "Points to add", null],
  "final-grade": ["", "", "score, weight per line"],
};

export function StudyFamily({ config }: { config: StudyFamilyConfig }) {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [list, setList] = useState("");
  const [la, lb, ll] = LABELS[config.op];
  const out = useMemo(() => RUN[config.op](a, b, list), [config.op, a, b, list]);
  const isList = config.op === "gpa" || config.op === "weighted-grade" || config.op === "final-grade";
  return (
    <div className="stack">
      <div className="cols">
        {la && <Num label={la} value={a} onChange={setA} />}
        {lb && <Num label={lb} value={b} onChange={setB} />}
      </div>
      {ll && (
        <Field label={ll}>
          {isList ? <textarea rows={5} value={list} onChange={(e) => setList(e.target.value)} /> : <input value={list} onChange={(e) => setList(e.target.value)} />}
        </Field>
      )}
      {out.startsWith("Enter") || out.startsWith("Use") ? <ErrorNote>{out}</ErrorNote> : <Output value={out} rows={5} mono label="Result" />}
    </div>
  );
}
