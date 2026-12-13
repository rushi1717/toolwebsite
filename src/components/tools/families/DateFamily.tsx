"use client";

import { useMemo, useState } from "react";
import { ErrorNote, Field, Num, Output } from "../ui";

export type DateOpId = "diff" | "add-days" | "week-number" | "iso" | "relative" | "duration" | "working-days";
export type DateFamilyConfig = { op: DateOpId };

const DAY = 86400000;
const today = () => new Date().toISOString().slice(0, 10);
const parse = (s: string) => new Date(`${s}T00:00:00`);

const isoWeek = (d: Date) => {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const start = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t.getTime() - start.getTime()) / DAY + 1) / 7);
};

const RUN: Record<DateOpId, (a: string, b: string, n: number) => string> = {
  diff: (a, b) => {
    const x = parse(a);
    const y = parse(b);
    if (Number.isNaN(x.getTime()) || Number.isNaN(y.getTime())) return "";
    const days = Math.round((y.getTime() - x.getTime()) / DAY);
    return `Days between: ${days}\nWeeks: ${(days / 7).toFixed(2)}\nMonths: ${(days / 30.44).toFixed(2)}\nYears: ${(days / 365.25).toFixed(2)}`;
  },
  "add-days": (a, _b, n) => {
    const x = parse(a);
    if (Number.isNaN(x.getTime())) return "";
    const r = new Date(x.getTime() + n * DAY);
    return `${n >= 0 ? "After" : "Before"} ${Math.abs(n)} days: ${r.toISOString().slice(0, 10)} (${r.toDateString()})`;
  },
  "week-number": (a) => {
    const x = parse(a);
    if (Number.isNaN(x.getTime())) return "";
    const start = new Date(x.getFullYear(), 0, 1);
    return `ISO week: ${isoWeek(x)}\nDay of year: ${Math.round((x.getTime() - start.getTime()) / DAY) + 1}\nWeekday: ${x.toDateString().slice(0, 3)}`;
  },
  iso: (a) => {
    const x = parse(a);
    if (Number.isNaN(x.getTime())) return "";
    return `ISO 8601: ${x.toISOString()}\nRFC 2822: ${x.toUTCString()}\nUnix: ${Math.floor(x.getTime() / 1000)}`;
  },
  relative: (a) => {
    const x = parse(a);
    if (Number.isNaN(x.getTime())) return "";
    const diff = Math.round((x.getTime() - Date.now()) / DAY);
    const abs = Math.abs(diff);
    const unit = abs < 1 ? "today" : abs < 7 ? `${abs} day${abs === 1 ? "" : "s"}` : abs < 30 ? `${Math.round(abs / 7)} weeks` : abs < 365 ? `${Math.round(abs / 30.44)} months` : `${Math.round(abs / 365.25)} years`;
    return diff === 0 ? "Today" : diff > 0 ? `In ${unit}` : `${unit} ago`;
  },
  duration: (_a, _b, n) => {
    const total = Math.abs(n);
    const h = Math.floor(total / 60);
    const m = total % 60;
    return `${total} minutes = ${h}h ${m}m\nISO 8601: PT${h ? `${h}H` : ""}${m ? `${m}M` : ""}`;
  },
  "working-days": (a, b) => {
    const x = parse(a);
    const y = parse(b);
    if (Number.isNaN(x.getTime()) || Number.isNaN(y.getTime())) return "";
    const sign = y < x ? -1 : 1;
    const cur = new Date(Math.min(x.getTime(), y.getTime()));
    const end = Math.max(x.getTime(), y.getTime());
    let count = 0;
    while (cur.getTime() < end) {
      const day = cur.getDay();
      if (day !== 0 && day !== 6) count++;
      cur.setDate(cur.getDate() + 1);
    }
    return `Working days: ${count * sign}`;
  },
};

export function DateFamily({ config }: { config: DateFamilyConfig }) {
  const [a, setA] = useState(today());
  const [b, setB] = useState(today());
  const [n, setN] = useState("7");
  const needsSecond = config.op === "diff" || config.op === "working-days";
  const r = useMemo(() => RUN[config.op](a, b, Math.floor(Number(n)) || 0), [config.op, a, b, n]);
  return (
    <div className="stack">
      <div className="cols">
        <Field label={config.op === "diff" || config.op === "working-days" ? "From date" : "Date"}>
          <input type="date" value={a} onChange={(e) => setA(e.target.value)} />
        </Field>
        {needsSecond && (
          <Field label="To date">
            <input type="date" value={b} onChange={(e) => setB(e.target.value)} />
          </Field>
        )}
        {(config.op === "add-days" || config.op === "duration") && (
          <Num label={config.op === "duration" ? "Minutes" : "Days (negative to go back)"} value={n} onChange={setN} />
        )}
      </div>
      {r ? <Output value={r} rows={6} mono label="Result" /> : <ErrorNote>Pick a valid date.</ErrorNote>}
    </div>
  );
}
