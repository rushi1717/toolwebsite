"use client";

import { useMemo, useState } from "react";
import { ErrorNote, Field, Num, Output } from "../ui";

export type MathOpId =
  | "prime" | "factor" | "gcd-lcm" | "factorial" | "exponent" | "log" | "modulo"
  | "quadratic" | "fraction" | "average" | "weighted" | "ratio" | "proportion";

export type MathFamilyConfig = { op: MathOpId };

const num = (s: string) => (s.trim() === "" ? NaN : Number(s));

const isPrime = (n: number) => {
  if (n < 2) return false;
  if (n % 2 === 0) return n === 2;
  for (let i = 3; i * i <= n; i += 2) if (n % i === 0) return false;
  return true;
};

const RUN: Record<MathOpId, (a: string, b: string, list: string) => string> = {
  prime: (a) => {
    const n = Math.floor(num(a));
    if (!Number.isFinite(n) || n < 0) return "";
    if (isPrime(n)) return `${n} is prime.`;
    let next = n + 1;
    while (!isPrime(next)) next++;
    return `${n} is not prime.\nNext prime: ${next}`;
  },
  factor: (a) => {
    let n = Math.floor(num(a));
    if (!Number.isFinite(n) || n < 2) return "";
    const out: string[] = [];
    for (let d = 2; d * d <= n; d++) while (n % d === 0) { out.push(String(d)); n /= d; }
    if (n > 1) out.push(String(n));
    return `${a} = ${out.join(" x ")}`;
  },
  "gcd-lcm": (a, b) => {
    const x = Math.abs(Math.floor(num(a)));
    const y = Math.abs(Math.floor(num(b)));
    if (!Number.isFinite(x) || !Number.isFinite(y) || !x || !y) return "";
    const gcd = (p: number, q: number): number => (q ? gcd(q, p % q) : p);
    const g = gcd(x, y);
    return `GCD: ${g}\nLCM: ${(x / g) * y}`;
  },
  factorial: (a) => {
    const n = Math.floor(num(a));
    if (!Number.isFinite(n) || n < 0 || n > 1000) return "Enter a whole number from 0 to 1000.";
    let r = BigInt(1);
    for (let i = 2; i <= n; i++) r *= BigInt(i);
    return `${n}! = ${r.toString()}`;
  },
  exponent: (a, b) => {
    const x = num(a);
    const y = num(b);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return "";
    return `${x}^${y} = ${Math.pow(x, y)}\n${y}th root of ${x} = ${x < 0 && y % 2 === 0 ? "not real" : Math.sign(x) * Math.pow(Math.abs(x), 1 / y)}`;
  },
  log: (a, b) => {
    const x = num(a);
    const base = num(b) || Math.E;
    if (!(x > 0)) return "Log needs a positive number.";
    return `log base ${base} of ${x} = ${Math.log(x) / Math.log(base)}\nln(${x}) = ${Math.log(x)}\nlog10 = ${Math.log10(x)}`;
  },
  modulo: (a, b) => {
    const x = num(a);
    const y = num(b);
    if (!Number.isFinite(x) || !Number.isFinite(y) || y === 0) return "";
    const m = ((x % y) + y) % y;
    return `Modulo: ${m}\nRemainder: ${x % y}\nQuotient: ${Math.trunc(x / y)}`;
  },
  quadratic: (a, b, list) => {
    const A = num(a);
    const B = num(b);
    const C = num(list);
    if (!Number.isFinite(A) || !Number.isFinite(B) || !Number.isFinite(C) || A === 0) return "Enter a, b and c with a not zero.";
    const d = B * B - 4 * A * C;
    if (d < 0) {
      const re = (-B / (2 * A)).toFixed(4);
      const im = (Math.sqrt(-d) / (2 * A)).toFixed(4);
      return `Discriminant: ${d}\nRoots: ${re} ± ${im}i`;
    }
    const r = Math.sqrt(d);
    return `Discriminant: ${d}\nRoot 1: ${((-B + r) / (2 * A)).toFixed(6)}\nRoot 2: ${((-B - r) / (2 * A)).toFixed(6)}`;
  },
  fraction: (a, b, list) => {
    const [c, d] = list.split("/").map((x) => Math.floor(Number(x.trim())));
    const A = Math.floor(num(a));
    const B = Math.floor(num(b));
    if (![A, B, c, d].every(Number.isFinite) || !B || !d) return "Use whole numbers; denominators cannot be zero.";
    const n = A * d + c * B;
    const den = B * d;
    const gcd = (p: number, q: number): number => (q ? gcd(q, Math.abs(p % q)) : Math.abs(p));
    const g = gcd(n, den) || 1;
    return `${A}/${B} + ${c}/${d} = ${n / g}/${den / g} = ${(n / den).toFixed(6)}`;
  },
  average: (_a, _b, list) => {
    const nums = list.split(/[\s,]+/).map(Number).filter(Number.isFinite);
    if (!nums.length) return "";
    const sum = nums.reduce((x, y) => x + y, 0);
    const sorted = [...nums].sort((x, y) => x - y);
    const mid = Math.floor(sorted.length / 2);
    return `Count: ${nums.length}\nSum: ${sum}\nMean: ${sum / nums.length}\nMedian: ${sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2}`;
  },
  weighted: (_a, _b, list) => {
    let sw = 0;
    let sv = 0;
    for (const line of list.split(/\r?\n/)) {
      const [v, w] = line.split(/[,:\s]+/).map(Number);
      if (Number.isFinite(v) && Number.isFinite(w)) {
        sv += v * w;
        sw += w;
      }
    }
    return sw ? `Weighted average: ${sv / sw}` : "Use one pair per line, like: 80, 3";
  },
  ratio: (a, b) => {
    const x = Math.abs(Math.floor(num(a)));
    const y = Math.abs(Math.floor(num(b)));
    if (!x || !y) return "";
    const gcd = (p: number, q: number): number => (q ? gcd(q, p % q) : p);
    const g = gcd(x, y);
    return `Simplified: ${x / g} : ${y / g}`;
  },
  proportion: (a, b, list) => {
    const A = num(a);
    const B = num(b);
    const C = num(list);
    if (!Number.isFinite(A) || !Number.isFinite(B) || !Number.isFinite(C) || !A) return "Enter a, b and c for a : b = c : x";
    return `x = ${(B * C) / A}`;
  },
};

const FIELDS: Record<MathOpId, [string, string, string | null]> = {
  prime: ["Number", "", null],
  factor: ["Number", "", null],
  "gcd-lcm": ["First number", "Second number", null],
  factorial: ["n", "", null],
  exponent: ["Base", "Exponent", null],
  log: ["Number", "Base", null],
  modulo: ["Dividend", "Divisor", null],
  quadratic: ["a", "b", "c"],
  fraction: ["Numerator 1", "Denominator 1", "Numerator 2 / Denominator 2"],
  average: ["", "", "Numbers, separated by spaces or commas"],
  weighted: ["", "", "value, weight per line"],
  ratio: ["First number", "Second number", null],
  proportion: ["a", "b", "c"],
};

export function MathFamily({ config }: { config: MathFamilyConfig }) {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [list, setList] = useState("");
  const [labelA, labelB, labelList] = FIELDS[config.op];

  const r = useMemo(() => {
    try {
      return RUN[config.op](a, b, list);
    } catch {
      return "Could not calculate that.";
    }
  }, [config.op, a, b, list]);

  return (
    <div className="stack">
      <div className="cols">
        {labelA && <Num label={labelA} value={a} onChange={setA} />}
        {labelB && <Num label={labelB} value={b} onChange={setB} />}
      </div>
      {labelList && (
        <Field label={labelList}>
          {config.op === "average" || config.op === "weighted" ? (
            <textarea rows={5} value={list} onChange={(e) => setList(e.target.value)} />
          ) : (
            <input value={list} onChange={(e) => setList(e.target.value)} />
          )}
        </Field>
      )}
      {r.startsWith("Enter") || r.startsWith("Use") || r.startsWith("Log needs") ? <ErrorNote>{r}</ErrorNote> : <Output value={r} rows={6} mono label="Result" />}
    </div>
  );
}
