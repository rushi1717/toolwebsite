"use client";

import { useMemo, useState } from "react";

type Field = { key: string; label: string; rows?: number; mono?: boolean; placeholder?: string; def?: string };
type Kind = { fields: Field[]; run: (v: Record<string, string>) => string };

const F = (key: string, label: string, def = "", placeholder = ""): Field => ({ key, label, rows: 1, mono: true, def, placeholder });
const T = (key: string, label: string, rows = 6, placeholder = ""): Field => ({ key, label, rows, mono: true, placeholder });

const ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

function two(n: number): string {
  if (n < 20) return ONES[n];
  return TENS[Math.floor(n / 10)] + (n % 10 ? " " + ONES[n % 10] : "");
}

function words(n: number): string {
  if (n === 0) return "zero";
  const parts: string[] = [];
  const crore = Math.floor(n / 10000000); n %= 10000000;
  const lakh = Math.floor(n / 100000); n %= 100000;
  const thousand = Math.floor(n / 1000); n %= 1000;
  const hundred = Math.floor(n / 100); n %= 100;
  if (crore) parts.push(two(crore) + " crore");
  if (lakh) parts.push(two(lakh) + " lakh");
  if (thousand) parts.push(two(thousand) + " thousand");
  if (hundred) parts.push(ONES[hundred] + " hundred");
  if (n) parts.push(two(n));
  return parts.join(" ");
}

function grade(pct: number) {
  if (pct >= 90) return "O (10)";
  if (pct >= 80) return "A+ (9)";
  if (pct >= 70) return "A (8)";
  if (pct >= 60) return "B+ (7)";
  if (pct >= 50) return "B (6)";
  if (pct >= 45) return "C (5)";
  if (pct >= 40) return "P (4)";
  return "F (0)";
}

const POINTS: Record<string, number> = { O: 10, "A+": 9, A: 8, "B+": 7, B: 6, C: 5, P: 4, F: 0 };

function num(v: string, name: string): number {
  const n = Number(String(v).replace(/,/g, "").trim());
  if (!isFinite(n)) throw new Error(`${name} must be a number`);
  return n;
}

const KINDS: Record<string, Kind> = {
  "attendance-plan": {
    fields: [F("total", "Classes held so far", "", "40"), F("attended", "Classes attended", "", "26"), F("need", "Required percentage", "75")],
    run: (v) => {
      const total = num(v.total, "Classes held");
      const attended = num(v.attended, "Classes attended");
      const need = num(v.need, "Required percentage") / 100;
      const pct = total ? (attended / total) * 100 : 0;
      const lines = [`Current attendance: ${pct.toFixed(1)}% (${attended}/${total})`];
      if (attended / total >= need) {
        const canMiss = Math.floor(attended / need - total);
        lines.push(canMiss > 0 ? `You can miss ${canMiss} more class(es) and stay at or above ${need * 100}%.` : `You are exactly at the limit. The next absence drops you below ${need * 100}%.`);
      } else {
        const must = Math.ceil((need * total - attended) / (1 - need));
        lines.push(`You are below ${need * 100}%. Attend the next ${must} class(es) without a break to recover.`);
      }
      return lines.join("\n");
    },
  },
  "internal-aggregate": {
    fields: [F("im", "Internal marks obtained", "", "14"), F("imax", "Internal maximum", "20"), F("em", "External marks obtained", "", "52"), F("emax", "External maximum", "80"), F("iw", "Internal weight %", "20"), F("ew", "External weight %", "80")],
    run: (v) => {
      const im = num(v.im, "Internal marks"), imax = num(v.imax, "Internal maximum");
      const em = num(v.em, "External marks"), emax = num(v.em, "External maximum");
      const iw = num(v.iw, "Internal weight"), ew = num(v.ew, "External weight");
      if (imax <= 0 || emax <= 0) throw new Error("Maximums must be above zero");
      if (Math.abs(iw + ew - 100) > 0.01) throw new Error("Weights must add to 100");
      const pct = (im / imax) * iw + (em / emax) * ew;
      const pass = pct >= 40 && em / emax >= 0.4;
      return `Weighted total: ${pct.toFixed(2)}%\nGrade: ${grade(pct)}\nResult: ${pass ? "pass" : "fail (needs 40% overall and 40% in the external)"}`;
    },
  },
  "sgpa-calc": {
    fields: [T("input", "One subject per line: credits, grade", 8, "4, A+\n3, O\n2, B")],
    run: (v) => {
      let cred = 0, pts = 0;
      const rows: string[] = [];
      v.input.split(/\r?\n/).forEach((line, i) => {
        const t = line.trim();
        if (!t) return;
        const [c, g] = t.split(/[,;\s]+/);
        const cr = num(c, `Credits on line ${i + 1}`);
        const key = String(g ?? "").toUpperCase().replace(/[^A-Z+]/g, "");
        if (!(key in POINTS)) throw new Error(`Unknown grade "${g}" on line ${i + 1}`);
        cred += cr;
        pts += cr * POINTS[key];
        rows.push(`  ${cr} credits at ${key} (${POINTS[key]})`);
      });
      if (!cred) throw new Error("No subjects found");
      return `Subjects:\n${rows.join("\n")}\n\nTotal credits: ${cred}\nSGPA: ${(pts / cred).toFixed(2)} / 10`;
    },
  },
  "cgpa-to-percentage": {
    fields: [F("cgpa", "CGPA", "", "8.4"), F("conv", "Multiplier (9.5 CBSE, 10, 9)", "9.5")],
    run: (v) => {
      const c = num(v.cgpa, "CGPA"), k = num(v.conv, "Multiplier");
      if (c < 0 || c > 10) throw new Error("CGPA should be between 0 and 10");
      return `${c} CGPA x ${k} = ${(c * k).toFixed(2)}%`;
    },
  },
  "percentage-to-cgpa": {
    fields: [F("pct", "Percentage", "", "80"), F("conv", "Divisor (9.5 CBSE, 10, 9)", "9.5")],
    run: (v) => {
      const p = num(v.pct, "Percentage"), k = num(v.conv, "Divisor");
      if (k <= 0) throw new Error("Divisor must be above zero");
      return `${p}% / ${k} = ${(p / k).toFixed(2)} CGPA`;
    },
  },
  "marks-to-grade": {
    fields: [F("pct", "Percentage", "", "67")],
    run: (v) => {
      const p = num(v.pct, "Percentage");
      return `${p}% maps to grade ${grade(p)} on the 10-point scale.`;
    },
  },
  "revaluation-impact": {
    fields: [F("pct", "Current percentage", "", "48"), F("delta", "Marks gained per subject (average)", "", "6"), F("subjects", "Subjects", "5")],
    run: (v) => {
      const p = num(v.pct, "Percentage"), d = num(v.delta, "Gain"), s = num(v.subjects, "Subjects");
      if (s <= 0) throw new Error("Subjects must be above zero");
      const next = Math.min(100, p + d);
      return `Now: ${p}% (${grade(p)})\nAfter a ${d}-mark average gain across ${s} subject(s): ${next.toFixed(1)}% (${grade(next)})\nNet grade change: ${grade(p).split(" ")[0]} to ${grade(next).split(" ")[0]}`;
    },
  },
  "marks-needed": {
    fields: [F("done", "Weighted percentage already secured", "", "46"), F("donew", "Weight already completed %", "40"), F("target", "Target overall percentage", "", "60")],
    run: (v) => {
      const done = num(v.done, "Secured percentage"), dw = num(v.donew, "Completed weight"), t = num(v.target, "Target");
      if (dw >= 100) throw new Error("Completed weight must be below 100");
      const rest = 100 - dw;
      const need = (t * 100 - done * dw) / rest;
      if (need > 100) return `You need ${need.toFixed(1)}% in the remaining ${rest}% — above the maximum, so ${t}% is out of reach.`;
      if (need <= 0) return `Target already secured. You need only ${Math.max(0, need).toFixed(1)}% in the remaining ${rest}%.`;
      return `You need ${need.toFixed(1)}% across the remaining ${rest}% of the course to finish at ${t}%.`;
    },
  },
  "cbse-cgpa": {
    fields: [F("g1", "Subject 1 CGPA", "", "9"), F("g2", "Subject 2 CGPA", "", "8"), F("g3", "Subject 3 CGPA", "", "9"), F("g4", "Subject 4 CGPA", "", "7"), F("g5", "Subject 5 CGPA", "", "8")],
    run: (v) => {
      const gs = [v.g1, v.g2, v.g3, v.g4, v.g5].map((x, i) => num(x, `Subject ${i + 1} CGPA`));
      const avg = gs.reduce((a, b) => a + b, 0) / 5;
      return `Average CGPA: ${avg.toFixed(2)}\nCBSE percentage (x 9.5): ${(avg * 9.5).toFixed(2)}%`;
    },
  },
  "backlog-tracker": {
    fields: [T("input", "One subject per line: name, cleared (yes/no)", 8, "Data structures, no\nThermodynamics, yes")],
    run: (v) => {
      const rows = v.input.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (!rows.length) throw new Error("Nothing entered");
      let open = 0;
      const out = rows.map((r) => {
        const [name, state] = r.split(",").map((x) => x.trim());
        const done = /^y/i.test(state ?? "");
        if (!done) open++;
        return `  ${done ? "[cleared]" : "[pending]"} ${name}`;
      });
      return `${out.join("\n")}\n\nTotal: ${rows.length}, pending: ${open}, cleared: ${rows.length - open}`;
    },
  },
  "education-loan-emi": {
    fields: [F("p", "Loan amount", "", "400000"), F("r", "Annual interest %", "", "11"), F("n", "Repayment months", "", "84"), F("m", "Moratorium months", "12")],
    run: (v) => {
      const p = num(v.p, "Loan"), r = num(v.r, "Rate") / 1200, n = num(v.n, "Months"), m = num(v.m, "Moratorium");
      if (p <= 0 || n <= 0) throw new Error("Loan and months must be above zero");
      const interestDuring = p * r * m;
      const total = p + interestDuring;
      const emi = r ? (total * r) / (1 - Math.pow(1 + r, -n)) : total / n;
      return `Principal: ₹${p.toLocaleString("en-IN")}\nInterest accrued in moratorium: ₹${Math.round(interestDuring).toLocaleString("en-IN")}\nAmount to repay: ₹${Math.round(total).toLocaleString("en-IN")}\nEMI over ${n} months: ₹${Math.round(emi).toLocaleString("en-IN")}\nTotal interest paid: ₹${Math.round(emi * n - p).toLocaleString("en-IN")}`;
    },
  },
  "ctc-to-inhand": {
    fields: [F("ctc", "Annual CTC", "", "600000"), F("basic", "Basic as % of CTC", "40"), F("regime", "Regime (new or old)", "new")],
    run: (v) => {
      const ctc = num(v.ctc, "CTC");
      const bp = num(v.basic, "Basic percentage") / 100;
      if (bp <= 0 || bp > 1) throw new Error("Basic percentage must be between 1 and 100");
      const basic = ctc * bp;
      const pf = Math.min(basic * 0.12, 21600);
      const std = 50000;
      let taxable = Math.max(0, ctc - pf - std);
      let tax = 0;
      const newSlabs: [number, number][] = [[400000, 0], [800000, 0.05], [1200000, 0.1], [1600000, 0.15], [2000000, 0.2], [2400000, 0.25], [Infinity, 0.3]];
      const oldSlabs: [number, number][] = [[250000, 0], [500000, 0.05], [1000000, 0.2], [Infinity, 0.3]];
      const slabs = /^o/i.test(v.regime) ? oldSlabs : newSlabs;
      let prev = 0;
      for (const [cap, rate] of slabs) {
        if (taxable > prev) tax += (Math.min(taxable, cap) - prev) * rate;
        prev = cap;
      }
      if (/^o/i.test(v.regime)) taxable = Math.max(0, taxable - 150000);
      const cess = tax * 0.04;
      const annual = ctc - pf - tax - cess;
      return `Basic: ₹${Math.round(basic).toLocaleString("en-IN")}\nPF (employee): ₹${Math.round(pf).toLocaleString("en-IN")}\nIncome tax + cess: ₹${Math.round(tax + cess).toLocaleString("en-IN")}\nTake-home: ₹${Math.round(annual).toLocaleString("en-IN")}/year, about ₹${Math.round(annual / 12).toLocaleString("en-IN")}/month\n\nEstimate only, ignoring HRA exemption, 80C and professional tax.`;
    },
  },
  "hostel-vs-pg": {
    fields: [F("h", "Hostel monthly rent", "", "6000"), F("p", "PG monthly rent", "", "9000"), F("t", "Daily commute cost to campus", "", "60"), F("d", "Commute days per month", "24"), F("f", "Extra food cost if in PG", "", "3000")],
    run: (v) => {
      const h = num(v.h, "Hostel rent"), p = num(v.p, "PG rent"), t = num(v.t, "Commute"), d = num(v.d, "Days"), f = num(v.f, "Food");
      const hostel = h;
      const pg = p + f + t * d;
      const diff = Math.abs(hostel - pg);
      return `Hostel true monthly cost: ₹${hostel.toLocaleString("en-IN")}\nPG plus commute true monthly cost: ₹${pg.toLocaleString("en-IN")}\n\n${hostel < pg ? `Hostel is cheaper by ₹${diff.toLocaleString("en-IN")} a month.` : pg < hostel ? `PG is cheaper by ₹${diff.toLocaleString("en-IN")} a month.` : "Both cost the same."}`;
    },
  },
  "bill-split": {
    fields: [F("amt", "Bill amount", "", "1200"), F("gst", "GST %", "5"), F("tip", "Tip %", "0"), F("ppl", "People", "4")],
    run: (v) => {
      const a = num(v.amt, "Amount"), g = num(v.gst, "GST"), t = num(v.tip, "Tip"), n = num(v.ppl, "People");
      if (n <= 0) throw new Error("People must be above zero");
      const total = a * (1 + g / 100 + t / 100);
      return `Bill: ₹${a.toLocaleString("en-IN")}\nGST: ₹${(a * g / 100).toFixed(2)}\nTip: ₹${(a * t / 100).toFixed(2)}\nTotal: ₹${total.toFixed(2)}\nPer person (${n}): ₹${(total / n).toFixed(2)}`;
    },
  },
  "rupees-in-words": {
    fields: [F("amt", "Amount in rupees", "", "125000")],
    run: (v) => {
      const raw = num(v.amt, "Amount");
      const rupees = Math.floor(raw);
      const paise = Math.round((raw - rupees) * 100);
      if (rupees > 999999999999) throw new Error("Too large");
      let out = words(rupees) + " rupees";
      if (paise) out += " and " + words(paise) + " paise";
      return out.charAt(0).toUpperCase() + out.slice(1) + " only";
    },
  },
  "stipend-check": {
    fields: [F("s", "Monthly stipend", "", "15000"), F("r", "Rent", "", "7000"), F("f", "Food and mess", "", "4000"), F("t", "Travel", "", "1500"), F("o", "Other fixed costs", "", "1000")],
    run: (v) => {
      const s = num(v.s, "Stipend"), costs = ["r", "f", "t", "o"].map((k) => num(v[k], k)).reduce((a, b) => a + b, 0);
      const left = s - costs;
      return `Total fixed cost: ₹${costs.toLocaleString("en-IN")}\nLeft from stipend: ₹${left.toLocaleString("en-IN")}\n\n${left > 0 ? "Viable, but check the buffer against one-off costs." : `Short by ₹${Math.abs(left).toLocaleString("en-IN")} a month.`}`;
    },
  },
  "mess-budget": {
    fields: [F("amt", "Monthly mess bill", "", "3500"), F("d", "Days in month", "30"), F("m", "Meals per day", "2")],
    run: (v) => {
      const a = num(v.amt, "Bill"), d = num(v.d, "Days"), m = num(v.m, "Meals");
      const meals = d * m;
      if (meals <= 0) throw new Error("Meals must be above zero");
      return `Per meal: ₹${(a / meals).toFixed(2)}\nPer day: ₹${(a / d).toFixed(2)}\nIf you skip ${m} meal(s) a day, you save about ₹${(a / d * m).toFixed(0)} a day.`;
    },
  },
  "aadhaar-mask": {
    fields: [T("input", "Aadhaar numbers, one per line", 6, "1234 5678 9012")],
    run: (v) => v.input.split(/\r?\n/).map((l) => {
      const d = l.replace(/\D/g, "");
      if (d.length !== 12) return `${l} -> not 12 digits`;
      const m = "XXXX XXXX " + d.slice(8);
      const spaced = d.replace(/(\d{4})(?=\d)/g, "$1 ");
      const grouped = spaced.slice(0, 10).replace(/\d/g, "X") + spaced.slice(10);
      return `${l} -> ${grouped}  (compact: ${m})`;
    }).join("\n"),
  },
  "pan-validate": {
    fields: [F("input", "PAN", "", "ABCDE1234F")],
    run: (v) => {
      const s = v.input.trim().toUpperCase();
      if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(s)) return "Invalid PAN format. Expected five letters, four digits, one letter.";
      const kinds: Record<string, string> = { A: "Association of persons", B: "Body of individuals", C: "Company", F: "Firm", G: "Government", H: "HUF", L: "Local authority", P: "Individual", T: "Trust" };
      return `Format valid. Fourth character "${s[3]}" means: ${kinds[s[3]] ?? "unknown holder type"}.`;
    },
  },
  "ifsc-validate": {
    fields: [F("input", "IFSC", "", "HDFC0001234")],
    run: (v) => {
      const s = v.input.trim().toUpperCase();
      if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(s)) return "Invalid IFSC format. Four letters, a zero, then six alphanumerics.";
      return `Format valid. Bank code: ${s.slice(0, 4)}, branch: ${s.slice(5)}. Branch existence still needs the bank's own lookup.`;
    },
  },
  "upi-validate": {
    fields: [F("input", "UPI ID", "", "name@okhdfcbank")],
    run: (v) => {
      const s = v.input.trim();
      if (!/^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(s)) return "Invalid UPI ID. Needs a handle, an @, then a provider.";
      return `Format valid. Handle: ${s.split("@")[0]}, provider: ${s.split("@")[1]}.`;
    },
  },
};

export function StudentCalc({ config }: { config: { kind: string } }) {
  const kind = KINDS[config.kind];
  const [vals, setVals] = useState<Record<string, string>>(() =>
    Object.fromEntries((kind?.fields ?? []).map((f) => [f.key, f.def ?? ""]))
  );
  const res = useMemo(() => {
    if (!kind) return { out: "", err: "Unknown tool" };
    try { return { out: kind.run(vals), err: "" }; } catch (e: any) { return { out: "", err: e?.message ?? String(e) }; }
  }, [kind, vals]);
  if (!kind) return <p className="note-box">Unknown tool.</p>;
  return (
    <div className="stack">
      {kind.fields.map((f) => (
        <label key={f.key} className="field">
          <span>{f.label}</span>
          {f.rows && f.rows > 1 ? (
            <textarea rows={f.rows} value={vals[f.key] ?? ""} placeholder={f.placeholder} spellCheck={false}
              onChange={(e) => setVals((p) => ({ ...p, [f.key]: e.target.value }))} className="mono"
              style={{ width: "100%", fontFamily: "ui-monospace, monospace" }} />
          ) : (
            <input value={vals[f.key] ?? ""} placeholder={f.placeholder} spellCheck={false} inputMode="decimal"
              onChange={(e) => setVals((p) => ({ ...p, [f.key]: e.target.value }))} />
          )}
        </label>
      ))}
      {res.err && <p className="note-box">{res.err}</p>}
      {res.out && (
        <div className="stack">
          <button className="btn" onClick={() => navigator.clipboard?.writeText(res.out)}>Copy</button>
          <pre className="mono" style={{ whiteSpace: "pre-wrap", wordBreak: "break-word", margin: 0 }}>{res.out}</pre>
        </div>
      )}
    </div>
  );
}

export default StudentCalc;
