"use client";

import { useMemo, useState } from "react";
import { CopyBtn, ErrorNote, Field, Output } from "../ui";

export type ColorOpId =
  | "hex-to-rgb" | "rgb-to-hex" | "hex-to-hsl" | "hsl-to-hex" | "hex-to-cmyk"
  | "shades" | "tints" | "tones" | "complement" | "triad" | "analogous" | "split"
  | "monochrome" | "random" | "luminance" | "contrast" | "tailwind" | "mix";

export type ColorFamilyConfig = { op: ColorOpId };

const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
const hex2 = (n: number) => clamp(n).toString(16).padStart(2, "0");

const parse = (s: string): [number, number, number] | null => {
  const t = s.trim().replace(/^#/, "");
  if (/^[0-9a-f]{3}$/i.test(t)) return [...t].map((c) => parseInt(c + c, 16)) as [number, number, number];
  if (/^[0-9a-f]{6}$/i.test(t)) return [0, 2, 4].map((i) => parseInt(t.slice(i, i + 2), 16)) as [number, number, number];
  const m = s.match(/rgb\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
};

const toHsl = ([r, g, b]: [number, number, number]) => {
  const R = r / 255;
  const G = g / 255;
  const B = b / 255;
  const max = Math.max(R, G, B);
  const min = Math.min(R, G, B);
  const l = (max + min) / 2;
  const d = max - min;
  if (!d) return [0, 0, l * 100] as [number, number, number];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === R ? ((G - B) / d) % 6 : max === G ? (B - R) / d + 2 : (R - G) / d + 4;
  return [Math.round(((h * 60) + 360) % 360), Math.round(s * 100), Math.round(l * 100)];
};

const fromHsl = (h: number, s: number, l: number): [number, number, number] => {
  const S = s / 100;
  const L = l / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = S * Math.min(L, 1 - L);
  const f = (n: number) => L - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [clamp(f(0) * 255), clamp(f(8) * 255), clamp(f(4) * 255)];
};

const hex = (c: [number, number, number]) => `#${c.map(hex2).join("")}`;
const lum = ([r, g, b]: [number, number, number]) => {
  const f = (v: number) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};

export function ColorFamily({ config }: { config: ColorFamilyConfig }) {
  const [input, setInput] = useState("#3b82f6");
  const [second, setSecond] = useState("#ffffff");

  const r = useMemo(() => {
    if (config.op === "random") {
      const c: [number, number, number] = [clamp(Math.random() * 255), clamp(Math.random() * 255), clamp(Math.random() * 255)];
      return { out: hex(c), err: "" };
    }
    const c = parse(input);
    if (!c) return { out: "", err: "Enter a hex or rgb() colour." };
    const [h, s, l] = toHsl(c);
    switch (config.op) {
      case "hex-to-rgb": return { out: `rgb(${c.join(", ")})`, err: "" };
      case "rgb-to-hex": return { out: hex(c), err: "" };
      case "hex-to-hsl": return { out: `hsl(${h}, ${s}%, ${l}%)`, err: "" };
      case "hsl-to-hex": return { out: hex(fromHsl(h, s, l)), err: "" };
      case "hex-to-cmyk": {
        const [R, G, B] = c.map((v) => v / 255);
        const k = 1 - Math.max(R, G, B);
        const f = (v: number) => Math.round(((1 - v - k) / (1 - k || 1)) * 100);
        return { out: `cmyk(${f(R)}%, ${f(G)}%, ${f(B)}%, ${Math.round(k * 100)}%)`, err: "" };
      }
      case "shades": return { out: [10, 20, 30, 40, 50, 60, 70, 80].map((d) => `${hex(fromHsl(h, s, l * (1 - d / 100)))} ${100 - d}%`).join("\n"), err: "" };
      case "tints": return { out: [10, 20, 30, 40, 50, 60, 70, 80].map((d) => `${hex(fromHsl(h, s, l + (100 - l) * (d / 100)))} ${d}%`).join("\n"), err: "" };
      case "tones": return { out: [10, 20, 30, 40, 50, 60, 70, 80].map((d) => `${hex(fromHsl(h, s * (1 - d / 100), l))} ${d}%`).join("\n"), err: "" };
      case "complement": return { out: hex(fromHsl((h + 180) % 360, s, l)), err: "" };
      case "triad": return { out: [0, 120, 240].map((d) => hex(fromHsl((h + d) % 360, s, l))).join("\n"), err: "" };
      case "analogous": return { out: [-30, -15, 0, 15, 30].map((d) => hex(fromHsl((h + d + 360) % 360, s, l))).join("\n"), err: "" };
      case "split": return { out: [0, 150, 210].map((d) => hex(fromHsl((h + d) % 360, s, l))).join("\n"), err: "" };
      case "monochrome": return { out: [15, 30, 45, 60, 75, 90].map((v) => hex(fromHsl(h, s, v))).join("\n"), err: "" };
      case "luminance": return { out: `Relative luminance: ${lum(c).toFixed(4)}\n${lum(c) > 0.5 ? "Light background" : "Dark background"}`, err: "" };
      case "contrast": {
        const c2 = parse(second);
        if (!c2) return { out: "", err: "Enter a valid second colour." };
        const a = lum(c);
        const b = lum(c2);
        const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        return { out: `Contrast: ${ratio.toFixed(2)}:1\nAA normal: ${ratio >= 4.5 ? "pass" : "fail"}\nAA large: ${ratio >= 3 ? "pass" : "fail"}\nAAA normal: ${ratio >= 7 ? "pass" : "fail"}`, err: "" };
      }
      case "tailwind": {
        const steps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
        return { out: steps.map((st) => `--color-${st}: ${hex(fromHsl(h, Math.min(100, s * (1 - (st - 500) / 1400)), st <= 500 ? 96 - st * 0.09 : 60 - (st - 500) * 0.08))};`).join("\n"), err: "" };
      }
      case "mix": {
        const c2 = parse(second) ?? [255, 255, 255];
        return { out: hex([(c[0] + c2[0]) / 2, (c[1] + c2[1]) / 2, (c[2] + c2[2]) / 2].map(clamp) as [number, number, number]), err: "" };
      }
      default: return { out: hex(c), err: "" };
    }
  }, [input, second, config.op]);

  return (
    <div className="stack">
      <div className="row">
        {config.op !== "random" && (
          <Field label="Colour"><input className="mono" value={input} onChange={(e) => setInput(e.target.value)} /></Field>
        )}
        {(config.op === "contrast" || config.op === "mix") && (
          <Field label="Second colour"><input className="mono" value={second} onChange={(e) => setSecond(e.target.value)} /></Field>
        )}
      </div>
      {r.err && <ErrorNote>{r.err}</ErrorNote>}
      {r.out && config.op !== "contrast" && (
        <div className="row">
          {r.out.split("\n").slice(0, 12).map((v, i) => (
            <span key={i} title={v} style={{ width: 34, height: 34, borderRadius: 8, background: v.split(" ")[0], border: "1px solid #ccc" }} />
          ))}
        </div>
      )}
      <div className="row">
        <CopyBtn text={r.out} />
      </div>
      <Output value={r.out} rows={10} mono label="Result" />
    </div>
  );
}
