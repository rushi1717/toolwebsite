"use client";

import { useState } from "react";
import { fmt } from "@/lib/format";
import type { UnitFamily } from "@/lib/units";
import { Btn, CopyBtn, Field, Sel } from "../ui";

const toCelsius = (v: number, u: string) => (u === "Celsius" ? v : u === "Fahrenheit" ? ((v - 32) * 5) / 9 : v - 273.15);
const fromCelsius = (c: number, u: string) => (u === "Celsius" ? c : u === "Fahrenheit" ? (c * 9) / 5 + 32 : c + 273.15);

export function UnitConvert({ config }: { config: UnitFamily }) {
  const [from, setFrom] = useState(config.defaultFrom);
  const [to, setTo] = useState(config.defaultTo);
  const [raw, setRaw] = useState("1");

  const names = Object.keys(config.units);
  const opts: [string, string][] = names.map((u) => [u, u]);
  const value = raw.trim() === "" ? NaN : Number(raw);

  const result = (() => {
    if (!Number.isFinite(value)) return NaN;
    if (config.temperature) return fromCelsius(toCelsius(value, from), to);
    if (config.fuel) {
      const perLitre = from === "Liters per 100 km" ? 100 / value : value * config.units[from];
      return to === "Liters per 100 km" ? 100 / perLitre : perLitre / config.units[to];
    }
    return (value * config.units[from]) / config.units[to];
  })();

  const digits = config.decimals ?? 8;
  const text = Number.isFinite(result) ? `${fmt(value, digits)} ${from} = ${fmt(result, digits)} ${to}` : "";

  return (
    <div className="stack">
      <div className="convrow">
        <Field label="Value">
          <input type="number" inputMode="decimal" step="any" value={raw} onChange={(e) => setRaw(e.target.value)} />
        </Field>
        <Sel label="From" value={from} onChange={setFrom} options={opts} />
        <Btn ghost onClick={() => { setFrom(to); setTo(from); }}>Swap</Btn>
        <Sel label="To" value={to} onChange={setTo} options={opts} />
      </div>
      {text && (
        <div className="row">
          <p className="big-result">{text}</p>
          <CopyBtn text={text} />
        </div>
      )}
      <div className="row">
        {names.filter((u) => u !== from).slice(0, 6).map((u) => (
          <Btn key={u} ghost small onClick={() => setTo(u)}>{from} to {u}</Btn>
        ))}
      </div>
    </div>
  );
}
