"use client";

import { useEffect, useState } from "react";
import { fmt } from "@/lib/format";
import { Field, Num, Seg, Sel, Split, Stat, Stats, ErrorNote, num } from "./ui";

function Sentence({ before, mid, after, fn }: { before: string; mid: string; after?: string; fn: (a: number, b: number) => string }) {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const A = num(a), B = num(b);
  const res = Number.isFinite(A) && Number.isFinite(B) ? fn(A, B) : "";
  return (
    <div className="sentence">
      <span>{before}</span>
      <input type="number" inputMode="decimal" aria-label="First value" value={a} onChange={(e) => setA(e.target.value)} />
      <span>{mid}</span>
      <input type="number" inputMode="decimal" aria-label="Second value" value={b} onChange={(e) => setB(e.target.value)} />
      {after && <span>{after}</span>}
      <output className="sentence-result">{res && `= ${res}`}</output>
    </div>
  );
}

export function PercentageCalculator() {
  return (
    <div className="stack">
      <Sentence before="What is" mid="% of" after="?" fn={(a, b) => fmt((a * b) / 100, 6)} />
      <Sentence before="" mid="is what percent of" after="?" fn={(a, b) => (b === 0 ? "–" : `${fmt((a / b) * 100, 6)}%`)} />
      <Sentence before="Change from" mid="to" fn={(a, b) => (a === 0 ? "–" : `${fmt(((b - a) / Math.abs(a)) * 100, 6)}%`)} />
    </div>
  );
}

const p2 = (n: number) => String(n).padStart(2, "0");
const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };

export function AgeCalculator() {
  const [dob, setDob] = useState("");
  const [asOf, setAsOf] = useState("");
  useEffect(() => setAsOf(todayStr()), []);
  const a = dob ? new Date(dob + "T00:00:00") : null;
  const b = asOf ? new Date(asOf + "T00:00:00") : null;
  let body = null;
  if (a && b && !Number.isNaN(a.getTime()) && !Number.isNaN(b.getTime())) {
    if (b < a) body = <ErrorNote>The date of birth is after the selected date.</ErrorNote>;
    else {
      let y = b.getFullYear() - a.getFullYear(), m = b.getMonth() - a.getMonth(), d = b.getDate() - a.getDate();
      if (d < 0) { m--; d += new Date(b.getFullYear(), b.getMonth(), 0).getDate(); }
      if (m < 0) { y--; m += 12; }
      const days = Math.round((b.getTime() - a.getTime()) / 864e5);
      let nb = new Date(b.getFullYear(), a.getMonth(), a.getDate());
      if (nb < b) nb = new Date(b.getFullYear() + 1, a.getMonth(), a.getDate());
      const left = Math.round((nb.getTime() - b.getTime()) / 864e5);
      body = (
        <>
          <p className="big-result">{y} years, {m} months, {d} days</p>
          <Stats>
            <Stat label="Total months" value={fmt(y * 12 + m, 0)} />
            <Stat label="Total weeks" value={fmt(Math.floor(days / 7), 0)} />
            <Stat label="Total days" value={fmt(days, 0)} />
            <Stat label="Next birthday in" value={left === 0 ? "Today" : `${left} day${left === 1 ? "" : "s"}`} />
          </Stats>
        </>
      );
    }
  }
  return (
    <div className="stack">
      <div className="cols">
        <Field label="Date of birth"><input type="date" value={dob} onChange={(e) => setDob(e.target.value)} /></Field>
        <Field label="Age on" hint="Defaults to today."><input type="date" value={asOf} onChange={(e) => setAsOf(e.target.value)} /></Field>
      </div>
      {body}
    </div>
  );
}

export function BmiCalculator() {
  const [unit, setUnit] = useState<"metric" | "imperial">("metric");
  const [cm, setCm] = useState("170");
  const [kg, setKg] = useState("65");
  const [ft, setFt] = useState("5");
  const [inch, setInch] = useState("7");
  const [lb, setLb] = useState("143");
  const m = unit === "metric" ? num(cm) / 100 : (num(ft) * 12 + (num(inch) || 0)) * 0.0254;
  const w = unit === "metric" ? num(kg) : num(lb) * 0.45359237;
  const ok = m > 0 && w > 0;
  const bmi = w / (m * m);
  const cat = bmi < 18.5 ? "Underweight" : bmi < 25 ? "Healthy weight" : bmi < 30 ? "Overweight" : "Obesity";
  const lo = 18.5 * m * m, hi = 24.9 * m * m;
  const show = (k: number) => (unit === "metric" ? `${fmt(k, 1)} kg` : `${fmt(k / 0.45359237, 1)} lb`);
  return (
    <div className="stack">
      <Seg label="Units" value={unit} onChange={setUnit} options={[["metric", "Metric (cm, kg)"], ["imperial", "Imperial (ft, lb)"]]} />
      {unit === "metric" ? (
        <div className="cols"><Num label="Height (cm)" value={cm} onChange={setCm} /><Num label="Weight (kg)" value={kg} onChange={setKg} /></div>
      ) : (
        <div className="cols">
          <div className="cols"><Num label="Height (ft)" value={ft} onChange={setFt} /><Num label="Height (in)" value={inch} onChange={setInch} /></div>
          <Num label="Weight (lb)" value={lb} onChange={setLb} />
        </div>
      )}
      {ok && (
        <Stats>
          <Stat label="BMI" value={fmt(bmi, 1)} />
          <Stat label="Category" value={cat} />
          <Stat label="Healthy range for your height" value={`${show(lo)} to ${show(hi)}`} />
        </Stats>
      )}
      <p className="field-hint">BMI is a general guide for adults and does not account for muscle, age or body type. It is not medical advice.</p>
    </div>
  );
}

export function EmiCalculator() {
  const [p, setP] = useState("1000000");
  const [rate, setRate] = useState("8.5");
  const [ten, setTen] = useState("20");
  const [unit, setUnit] = useState("years");
  const P = num(p), R = num(rate) / 12 / 100, N = unit === "years" ? num(ten) * 12 : num(ten);
  const ok = P > 0 && R >= 0 && N > 0;
  const emi = !ok ? 0 : R === 0 ? P / N : (P * R * Math.pow(1 + R, N)) / (Math.pow(1 + R, N) - 1);
  const total = emi * N;
  return (
    <div className="stack">
      <div className="cols">
        <Num label="Loan amount" value={p} onChange={setP} min={0} />
        <Num label="Interest rate (% per year)" value={rate} onChange={setRate} min={0} />
      </div>
      <div className="cols">
        <Num label="Loan tenure" value={ten} onChange={setTen} min={0} />
        <Sel label="Tenure in" value={unit} onChange={setUnit} options={[["years", "Years"], ["months", "Months"]]} />
      </div>
      {ok && (
        <>
          <Stats>
            <Stat label="Monthly EMI" value={fmt(emi)} />
            <Stat label="Total interest" value={fmt(total - P)} />
            <Stat label="Total payment" value={fmt(total)} />
          </Stats>
          <Split a={P} b={total - P} aLabel="Principal" bLabel="Interest" />
        </>
      )}
    </div>
  );
}

export function SipCalculator() {
  const [m, setM] = useState("5000");
  const [rate, setRate] = useState("12");
  const [yrs, setYrs] = useState("10");
  const M = num(m), i = num(rate) / 12 / 100, n = num(yrs) * 12;
  const ok = M > 0 && i >= 0 && n > 0;
  const fv = !ok ? 0 : i === 0 ? M * n : M * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
  const invested = M * n;
  return (
    <div className="stack">
      <div className="cols">
        <Num label="Monthly investment" value={m} onChange={setM} min={0} />
        <Num label="Expected return (% per year)" value={rate} onChange={setRate} min={0} />
      </div>
      <Num label="Time period (years)" value={yrs} onChange={setYrs} min={0} />
      {ok && (
        <>
          <Stats>
            <Stat label="Amount invested" value={fmt(invested)} />
            <Stat label="Estimated returns" value={fmt(fv - invested)} />
            <Stat label="Total value" value={fmt(fv)} />
          </Stats>
          <Split a={invested} b={fv - invested} aLabel="Invested" bLabel="Returns" />
          <p className="field-hint">An estimate that assumes a constant return. Real market returns vary and are not guaranteed.</p>
        </>
      )}
    </div>
  );
}

export function GstCalculator() {
  const [amt, setAmt] = useState("1000");
  const [rate, setRate] = useState("18");
  const [mode, setMode] = useState<"add" | "remove">("add");
  const A = num(amt), R = num(rate);
  const ok = A >= 0 && R >= 0;
  const base = mode === "add" ? A : A / (1 + R / 100);
  const gst = mode === "add" ? (A * R) / 100 : A - base;
  const total = mode === "add" ? A + gst : A;
  return (
    <div className="stack">
      <Seg label="Mode" value={mode} onChange={setMode} options={[["add", "Add GST"], ["remove", "Remove GST"]]} />
      <div className="cols">
        <Num label={mode === "add" ? "Amount before GST" : "Amount including GST"} value={amt} onChange={setAmt} min={0} />
        <Num label="GST rate (%)" value={rate} onChange={setRate} min={0} />
      </div>
      <div className="row">
        {["5", "12", "18", "28"].map((r) => (
          <button key={r} type="button" className="btn ghost sm" aria-pressed={rate === r} onClick={() => setRate(r)}>{r}%</button>
        ))}
      </div>
      {ok && (
        <Stats>
          <Stat label="Net amount" value={fmt(base)} />
          <Stat label="GST" value={fmt(gst)} />
          <Stat label="CGST + SGST (each)" value={fmt(gst / 2)} />
          <Stat label="Total" value={fmt(total)} />
        </Stats>
      )}
    </div>
  );
}
