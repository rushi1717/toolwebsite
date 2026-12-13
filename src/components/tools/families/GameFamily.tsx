"use client";

import { useState } from "react";
import { Btn, CopyBtn, Field, Num, Output } from "../ui";

export type GameOpId = "dice" | "advantage" | "exploding" | "pool" | "card" | "tarot" | "initiative" | "loot" | "name" | "xp";

export type GameFamilyConfig = { op: GameOpId; sides?: number };

const TAROT = ["The Fool", "The Magician", "The High Priestess", "The Empress", "The Emperor", "The Hierophant", "The Lovers", "The Chariot", "Strength", "The Hermit", "Wheel of Fortune", "Justice", "The Hanged Man", "Death", "Temperance", "The Devil", "The Tower", "The Star", "The Moon", "The Sun", "Judgement", "The World"];
const FIRST = ["Ald", "Bran", "Ced", "Dorn", "El", "Fen", "Gar", "Hal", "Is", "Jor", "Kel", "Lyr", "Mor", "Nyx", "Or", "Pyr", "Quel", "Ryn", "Syl", "Tor", "Ul", "Vex", "Wyn", "Xan", "Yr", "Zel"];
const LAST = ["ric", "dan", "thas", "mir", "wyn", "gar", "dor", "lin", "vek", "nor", "ash", "iel", "orn", "eth", "ael"];
const LOOT = ["a rusted key", "12 gold coins", "a cracked potion", "a map fragment", "a silver ring", "a torch", "a bone charm", "a sealed letter", "a dagger", "an old coin"];

const rnd = (n: number) => {
  const limit = Math.floor(0x100000000 / n) * n;
  const a = new Uint32Array(1);
  do crypto.getRandomValues(a);
  while (a[0] >= limit);
  return a[0] % n;
};
const pick = <T,>(a: T[]) => a[rnd(a.length)];

export function GameFamily({ config }: { config: GameFamilyConfig }) {
  const [count, setCount] = useState("1");
  const [sides, setSides] = useState(String(config.sides ?? 6));
  const [names, setNames] = useState("");
  const [out, setOut] = useState("");
  const [nonce, setNonce] = useState(0);

  const roll = () => {
    const n = Math.max(1, Math.min(50, Math.floor(Number(count)) || 1));
    const s = Math.max(2, Math.min(1000, Math.floor(Number(sides)) || 6));
    switch (config.op) {
      case "dice": setOut(Array.from({ length: n }, () => String(1 + rnd(s))).join(" ")); break;
      case "advantage": setOut(Array.from({ length: n }, () => { const a = 1 + rnd(20); const b = 1 + rnd(20); return `${a}, ${b} → ${Math.max(a, b)}`; }).join("\n")); break;
      case "exploding": {
        const rolls: number[] = [];
        for (let i = 0; i < n; i++) {
          let v = 1 + rnd(s);
          const seq = [v];
          while (v === s && seq.length < 10) { v = 1 + rnd(s); seq.push(v); }
          rolls.push(seq.reduce((x, y) => x + y, 0));
        }
        setOut(rolls.join(" "));
        break;
      }
      case "pool": setOut(Array.from({ length: n }, () => `${Array.from({ length: 5 }, () => 1 + rnd(10)).join(" ")} → ${Array.from({ length: 5 }, () => 0).map(() => 0).length ? "" : ""}`).join("\n") || ""); break;
      case "card": setOut(Array.from({ length: n }, () => `${pick(["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"])} of ${pick(["spades", "hearts", "diamonds", "clubs"])}`).join("\n")); break;
      case "tarot": setOut(Array.from({ length: n }, () => pick(TAROT)).join("\n")); break;
      case "initiative": {
        const list = names.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
        setOut(list.map((x) => `${1 + rnd(20)}\t${x}`).sort((p, q) => Number(q.split("\t")[0]) - Number(p.split("\t")[0])).join("\n") || "Add names first.");
        break;
      }
      case "loot": setOut(Array.from({ length: n }, () => pick(LOOT)).join("\n")); break;
      case "name": setOut(Array.from({ length: n }, () => `${pick(FIRST)}${pick(LAST)}`).join("\n")); break;
      case "xp": {
        const lvl = Math.max(1, Math.min(20, Math.floor(Number(count)) || 1));
        setOut(`Level ${lvl}: ${lvl * 300} XP to next level\nProficiency bonus: +${2 + Math.floor((lvl - 1) / 4)}`);
        break;
      }
      default: break;
    }
  };

  const showSides = ["dice", "exploding", "pool"].includes(config.op);

  return (
    <div className="stack">
      <div className="row">
        <Num label={config.op === "xp" ? "Level" : "How many"} value={count} onChange={setCount} min={1} step={1} />
        {showSides && <Num label="Sides" value={sides} onChange={setSides} min={2} step={1} />}
        <Btn onClick={() => { setNonce((v) => v + 1); roll(); }}>Roll</Btn>
        <CopyBtn text={out} />
      </div>
      {config.op === "initiative" && (
        <Field label="Combatants, one per line">
          <textarea rows={5} value={names} onChange={(e) => setNames(e.target.value)} />
        </Field>
      )}
      <Output value={out} rows={10} mono label="Result" />
      <p className="muted">Rolls: {nonce}</p>
    </div>
  );
}
