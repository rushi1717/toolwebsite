"use client";

import { useMemo, useState } from "react";
import { Field, Num, Output } from "../ui";

export type KitchenOpId = "scale" | "cup-to-gram" | "gram-to-cup" | "oven" | "pan" | "coffee" | "brine" | "dough" | "servings";

export type KitchenFamilyConfig = { op: KitchenOpId; grams?: number };

const DENSITY: Record<string, number> = { flour: 120, sugar: 200, butter: 227, rice: 185, oats: 90, cocoa: 85, honey: 340, milk: 245 };

export function KitchenFamily({ config }: { config: KitchenFamilyConfig }) {
  const [a, setA] = useState("1");
  const [b, setB] = useState("1");
  const [item, setItem] = useState("flour");

  const out = useMemo(() => {
    const x = Number(a);
    const y = Number(b);
    const d = DENSITY[item] ?? 120;
    switch (config.op) {
      case "scale": return Number.isFinite(x) && Number.isFinite(y) && y ? `${x} servings becomes:\n${(y / x).toFixed(2)}x every ingredient` : "";
      case "cup-to-gram": return Number.isFinite(x) ? `${x} cup(s) of ${item} = ${Math.round(x * d)} g` : "";
      case "gram-to-cup": return Number.isFinite(x) ? `${x} g of ${item} = ${(x / d).toFixed(2)} cups` : "";
      case "oven": {
        const c = Number(a);
        if (!Number.isFinite(c)) return "";
        const f = Math.round((c * 9) / 5 + 32);
        const gas = c <= 140 ? 1 : c <= 150 ? 2 : c <= 160 ? 3 : c <= 180 ? 4 : c <= 190 ? 5 : c <= 200 ? 6 : c <= 220 ? 7 : 8;
        return `${c} °C = ${f} °F = gas mark ${gas}`;
      }
      case "pan": {
        const side = Number(a);
        if (!Number.isFinite(side)) return "";
        const round = Math.sqrt((side * side * 4) / Math.PI);
        return `Square ${side} cm pan ≈ round ${round.toFixed(1)} cm tin`;
      }
      case "coffee": return Number.isFinite(x) && Number.isFinite(y) ? `Use ${(x * 16).toFixed(0)} g coffee for ${x} cups (1:${y})` : "";
      case "brine": return Number.isFinite(x) && Number.isFinite(y) ? `Salt: ${(x * y / 100).toFixed(1)} g\nWater: ${x} ml` : "";
      case "dough": return Number.isFinite(x) && Number.isFinite(y) ? `Water: ${(x * y / 100).toFixed(0)} g\nFlour: ${x} g` : "";
      case "servings": return Number.isFinite(x) && Number.isFinite(y) ? `Each serving: ${(x / y).toFixed(2)}` : "";
      default: return "";
    }
  }, [a, b, item, config.op]);

  const needsItem = config.op === "cup-to-gram" || config.op === "gram-to-cup";

  return (
    <div className="stack">
      <div className="cols">
        <Num label={config.op === "oven" ? "Celsius" : config.op === "pan" ? "Pan side (cm)" : config.op === "servings" ? "Total" : "Amount"} value={a} onChange={setA} />
        {["scale", "coffee", "brine", "dough", "servings"].includes(config.op) && (
          <Num label={config.op === "scale" ? "New servings" : config.op === "coffee" ? "Ratio 1:x" : config.op === "dough" ? "Hydration %" : config.op === "brine" ? "Salt %" : "People"} value={b} onChange={setB} />
        )}
      </div>
      {needsItem && (
        <Field label="Ingredient">
          <select value={item} onChange={(e) => setItem(e.target.value)}>
            {Object.keys(DENSITY).map((k) => <option key={k} value={k}>{k}</option>)}
          </select>
        </Field>
      )}
      <Output value={out} rows={5} mono label="Result" />
    </div>
  );
}
