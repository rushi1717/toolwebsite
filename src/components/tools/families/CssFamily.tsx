"use client";

import { useMemo, useState } from "react";
import { Field, Num, Output } from "../ui";

export type CssOpId =
  | "radius" | "box-shadow" | "text-shadow" | "linear-gradient" | "radial-gradient"
  | "clamp" | "glass" | "neumorph" | "blob" | "noise" | "stripes" | "dots" | "checks"
  | "grid" | "aspect" | "transition" | "rotate" | "scale" | "blur" | "outline" | "scroll-snap";

export type CssFamilyConfig = { op: CssOpId; color?: string; color2?: string };

const RUN: Record<CssOpId, (a: number, c1: string, c2: string) => string> = {
  radius: (a) => `border-radius: ${a}px;`,
  "box-shadow": (a, c) => `box-shadow: 0 ${a}px ${a * 2}px ${c};`,
  "text-shadow": (a, c) => `text-shadow: 0 ${a}px ${a * 2}px ${c};`,
  "linear-gradient": (a, c1, c2) => `background: linear-gradient(${a}deg, ${c1}, ${c2});`,
  "radial-gradient": (a, c1, c2) => `background: radial-gradient(circle at ${a}% ${a}%, ${c1}, ${c2});`,
  clamp: (a) => {
    const min = Math.max(1, Math.round(a / 2));
    return `font-size: clamp(${min}px, ${a / 10}vw + ${min}px, ${a * 2}px);`;
  },
  glass: (a, c) => `background: ${c}1a;\nbackdrop-filter: blur(${a}px);\nborder: 1px solid ${c}33;\nborder-radius: ${a * 2}px;`,
  neumorph: (a, c) => `background: ${c};\nbox-shadow: ${a}px ${a}px ${a * 2}px ${c}cc, -${a}px -${a}px ${a * 2}px #ffffff;`,
  blob: (a) => `border-radius: ${a}% ${100 - a}% ${a}% ${100 - a}% / ${100 - a}% ${a}% ${100 - a}% ${a}%;`,
  noise: () => `background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='0.8'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='0.35'/%3E%3C/svg%3E");`,
  stripes: (a, c) => `background: repeating-linear-gradient(45deg, ${c}, ${c} ${a}px, transparent ${a}px, transparent ${a * 2}px);`,
  dots: (a, c) => `background-image: radial-gradient(${c} 1px, transparent 1px);\nbackground-size: ${a}px ${a}px;`,
  checks: (a, c) => `background-image: linear-gradient(45deg, ${c} 25%, transparent 25%, transparent 75%, ${c} 75%), linear-gradient(45deg, ${c} 25%, transparent 25%, transparent 75%, ${c} 75%);\nbackground-size: ${a}px ${a}px;\nbackground-position: 0 0, ${a / 2}px ${a / 2}px;`,
  grid: (a) => `display: grid;\ngrid-template-columns: repeat(${a}, minmax(0, 1fr));\ngap: 16px;`,
  aspect: (a) => `aspect-ratio: ${a} / 9;`,
  transition: (a) => `transition: all ${a * 30}ms cubic-bezier(0.4, 0, 0.2, 1);`,
  rotate: (a) => `transform: rotate(${a * 3.6}deg);`,
  scale: (a) => `transform: scale(${(a / 100 + 0.5).toFixed(2)});`,
  blur: (a) => `filter: blur(${a / 10}px);`,
  outline: (a, c) => `outline: ${Math.max(1, Math.round(a / 10))}px solid ${c};\noutline-offset: ${a / 10}px;`,
  "scroll-snap": () => `scroll-snap-type: x mandatory;\nscroll-behavior: smooth;\noverscroll-behavior-x: contain;`,
};

export function CssFamily({ config }: { config: CssFamilyConfig }) {
  const [a, setA] = useState("24");
  const [c1, setC1] = useState(config.color ?? "#3b82f6");
  const [c2, setC2] = useState(config.color2 ?? "#a855f7");
  const out = useMemo(() => {
    try {
      return RUN[config.op](Math.max(0, Math.min(200, Math.floor(Number(a)) || 0)), c1, c2);
    } catch {
      return "";
    }
  }, [a, c1, c2, config.op]);
  return (
    <div className="stack">
      <div className="row">
        <Num label="Amount" value={a} onChange={setA} min={0} step={1} />
        <Field label="Color"><input type="color" value={c1} onChange={(e) => setC1(e.target.value)} /></Field>
        <Field label="Second color"><input type="color" value={c2} onChange={(e) => setC2(e.target.value)} /></Field>
      </div>
      <Output value={out} rows={8} mono label="CSS" />
      <div style={{ padding: 24, borderRadius: 12, background: "#eef2f6" }}>
        <div style={{ width: 120, height: 80, background: c1, ...(config.op === "radius" ? { borderRadius: Number(a) || 0 } : {}) }} />
      </div>
    </div>
  );
}
