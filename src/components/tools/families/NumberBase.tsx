"use client";

import { useMemo, useState } from "react";
import { CopyBtn, ErrorNote, Field, Output, Sel } from "../ui";

export type BaseFamilyConfig = { from: number; to: number };

const DIGITS = "0123456789abcdefghijklmnopqrstuvwxyz";
const BASES: [string, string][] = Array.from({ length: 35 }, (_, i) => [String(i + 2), `Base ${i + 2}`]);

const parse = (input: string, base: number): bigint | null => {
  let s = input.trim().toLowerCase().replace(/[\s_]/g, "");
  const neg = s.startsWith("-");
  if (neg) s = s.slice(1);
  if (!s) return null;
  const B = BigInt(base);
  let acc = BigInt(0);
  for (const c of s) {
    const d = DIGITS.indexOf(c);
    if (d < 0 || d >= base) return null;
    acc = acc * B + BigInt(d);
  }
  return neg ? -acc : acc;
};

export function NumberBase({ config }: { config: BaseFamilyConfig }) {
  const [value, setValue] = useState("255");
  const [from, setFrom] = useState(String(config.from));
  const [to, setTo] = useState(String(config.to));

  const parsed = useMemo(() => parse(value, Number(from)), [value, from]);
  const out = parsed === null ? "" : parsed.toString(Number(to));

  return (
    <div className="stack">
      <div className="cols">
        <Field label="Number">
          <input className="mono" value={value} onChange={(e) => setValue(e.target.value)} spellCheck={false} />
        </Field>
        <Sel label="From base" value={from} onChange={setFrom} options={BASES} />
        <Sel label="To base" value={to} onChange={setTo} options={BASES} />
      </div>
      {value.trim() && parsed === null && <ErrorNote>That digit does not exist in base {from}.</ErrorNote>}
      {out && (
        <div className="row">
          <Output value={out} rows={2} mono label={`Base ${to}`} />
          <CopyBtn text={out} />
        </div>
      )}
      {parsed !== null && (
        <div className="stack">
          {[2, 8, 10, 16, 36].map((b) => (
            <div className="kv" key={b}>
              <span className="kv-key">Base {b}</span>
              <code className="kv-val">{parsed.toString(b)}</code>
              <CopyBtn text={parsed.toString(b)} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
