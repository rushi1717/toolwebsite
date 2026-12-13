"use client";

import { useEffect, useState } from "react";
import { Btn, CopyBtn, Field, Num, Output, Sel } from "../ui";

export type GenOpId =
  | "uuid4" | "nanoid" | "hex" | "pin" | "password" | "passphrase"
  | "random-int" | "dice" | "coin" | "card" | "lotto" | "team" | "pick";

export type GeneratorFamilyConfig = { ops: GenOpId[]; defaultOp?: GenOpId; count?: number };

const LOWER = "abcdefghijklmnopqrstuvwxyz";
const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const DIGITS = "0123456789";
const SYMBOLS = "!@#$%^&*()-_=+[]{};:,.?";
const WORDS = ("able acid acre aged also area army away baby back ball band bank barn base bath bear beat bell belt bend best bird blue boat body bone book boot born boss both bowl bulk burn bush busy cake call calm came camp card care cart case cash cast cell chat chip city club coal coat code cold come cook cool cope copy cord core cost crew crop dark data date dawn deal dean dear debt deep deer desk dial diet dirt dish dock does done door dose down draw drop drum dual duck dull dust duty each earn ease east easy edge exit face fact fade fail fair fall farm fast fear feed feel fell felt file fill film find fine fire firm fish five flat flow foam fold folk food foot ford form fort four free from fuel full fund gain game gate gear gift girl give glad goal goes gold golf gone good gray grew grid grip grow gulf hair half hall hand hang hard harm hate have head hear heat held hell help here hero high hill hint hire hold hole holy home hope host hour huge hunt hurt idea inch into iron item join jump jury just keen keep kept kick kind king knee knew know lack lady laid lake land lane last late lead leaf lean left less life lift like line link list live load loan lock long look loss lost loud love luck made mail main make male many mark mass math meal mean meat meet melt menu mere mild milk mill mind mine miss mode mood moon more most move much must name near neck need news next nice nine node none noon norm nose note noun oath once only onto open oral oven over pace pack page paid pain pair palm park part pass past path peak pick pile pink pipe plan play plot plug plus poem poet pole poll pool poor port post pull pure push quit race rail rain rank rare rate read real rear rely rent rest rice rich ride ring rise risk road rock role roll roof room root rope rose rule rush safe said sail salt same sand save seat seed seek seem seen self sell send sent serve set seven shake shall shape share sharp sheet shelf shell shift ship shoe shop shot show shut sick side sign silk sing sink site size skin slip slow small smart smile snow soft soil sold sole some song soon sort soul soup spot star stay step stick still stop store storm story stove such suit sure swim take talk tall tank tape task team tell tend term test text than that them then thin thing this thus tide tidy tile till time tiny tire told tone took tool tops torn tour town tree trip true tube turn twin type unit upon urge used user vary vast verb very view vote wage wait wake walk wall want warm wash wave ways weak wear week well went were west what when wide wife wild will wind wine wing wire wise wish with wood word wore work wrap yard yeah year your zero").split(" ");

const rnd = (max: number) => {
  const limit = Math.floor(0x100000000 / max) * max;
  const a = new Uint32Array(1);
  do crypto.getRandomValues(a);
  while (a[0] >= limit);
  return a[0] % max;
};
const pick = <T,>(a: T[]) => a[rnd(a.length)];
const fromSet = (set: string, n: number) => Array.from({ length: n }, () => set[rnd(set.length)]).join("");

type Ctx = { count: number; min: number; max: number; sides: number; sep: string };

const OPS: Record<GenOpId, { label: string; run: (c: Ctx, text: string) => string }> = {
  uuid4: { label: "UUID v4", run: (c) => Array.from({ length: c.count }, () => crypto.randomUUID()).join("\n") },
  nanoid: { label: "Nano ID", run: (c) => Array.from({ length: c.count }, () => fromSet(LOWER + UPPER + DIGITS + "_-", 21)).join("\n") },
  hex: { label: "Random hex", run: (c) => Array.from({ length: c.count }, () => { const b = new Uint8Array(16); crypto.getRandomValues(b); return Array.from(b, (x) => x.toString(16).padStart(2, "0")).join(""); }).join("\n") },
  pin: { label: "Numeric PIN", run: (c) => Array.from({ length: c.count }, () => fromSet(DIGITS, c.min)).join("\n") },
  password: {
    label: "Password",
    run: (c) => Array.from({ length: c.count }, () => {
      const all = LOWER + UPPER + DIGITS + SYMBOLS;
      const base = [pick([...LOWER]), pick([...UPPER]), pick([...DIGITS]), pick([...SYMBOLS])];
      while (base.length < c.min) base.push(pick([...all]));
      for (let i = base.length - 1; i > 0; i--) {
        const j = rnd(i + 1);
        [base[i], base[j]] = [base[j], base[i]];
      }
      return base.join("");
    }).join("\n"),
  },
  passphrase: { label: "Passphrase", run: (c) => Array.from({ length: c.count }, () => Array.from({ length: c.min }, () => pick(WORDS)).join(c.sep)).join("\n") },
  "random-int": { label: "Random number", run: (c) => Array.from({ length: c.count }, () => String(c.min + rnd(Math.max(1, c.max - c.min + 1)))).join("\n") },
  dice: { label: "Dice roll", run: (c) => Array.from({ length: c.count }, () => String(1 + rnd(c.sides))).join(" ") },
  coin: { label: "Coin flip", run: (c) => Array.from({ length: c.count }, () => pick(["Heads", "Tails"])).join("\n") },
  card: { label: "Playing card", run: (c) => Array.from({ length: c.count }, () => `${pick(["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"])} of ${pick(["spades", "hearts", "diamonds", "clubs"])}`).join("\n") },
  lotto: {
    label: "Lottery numbers",
    run: (c) => Array.from({ length: c.count }, () => {
      const pool = Array.from({ length: 49 }, (_, i) => i + 1);
      const out: number[] = [];
      while (out.length < 6) out.push(...pool.splice(rnd(pool.length), 1));
      return out.sort((a, b) => a - b).join(" ");
    }).join("\n"),
  },
  team: {
    label: "Split into teams",
    run: (c, text) => {
      const names = text.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
      if (names.length < 2) return "Add at least two names, one per line.";
      for (let i = names.length - 1; i > 0; i--) {
        const j = rnd(i + 1);
        [names[i], names[j]] = [names[j], names[i]];
      }
      const half = Math.ceil(names.length / 2);
      return `Team A\n${names.slice(0, half).join("\n")}\n\nTeam B\n${names.slice(half).join("\n")}`;
    },
  },
  pick: {
    label: "Pick from a list",
    run: (c, text) => {
      const items = text.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
      if (!items.length) return "Add one item per line.";
      return Array.from({ length: Math.min(c.count, items.length) }, () => pick(items)).join("\n");
    },
  },
};

export function GeneratorFamily({ config }: { config: GeneratorFamilyConfig }) {
  const [op, setOp] = useState<GenOpId>(config.defaultOp ?? config.ops[0]);
  const [count, setCount] = useState(String(config.count ?? 5));
  const [min, setMin] = useState("16");
  const [max, setMax] = useState("100");
  const [sides, setSides] = useState("6");
  const [sep, setSep] = useState("-");
  const [text, setText] = useState("");
  const [out, setOut] = useState("");
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    const c: Ctx = {
      count: Math.max(1, Math.min(500, Math.floor(Number(count)) || 1)),
      min: Math.max(1, Math.min(1000, Math.floor(Number(min)) || 1)),
      max: Math.max(2, Math.floor(Number(max)) || 100),
      sides: Math.max(2, Math.min(1000, Math.floor(Number(sides)) || 6)),
      sep,
    };
    setOut(OPS[op].run(c, text));
  }, [op, count, min, max, sides, sep, text, nonce]);

  const needsText = op === "team" || op === "pick";

  return (
    <div className="stack">
      {config.ops.length > 1 && (
        <Sel label="Generate" value={op} onChange={(v) => setOp(v as GenOpId)} options={config.ops.map((o): [string, string] => [o, OPS[o].label])} />
      )}
      <div className="row">
        <Num label={op === "dice" ? "Dice to roll" : "How many"} value={count} onChange={setCount} min={1} step={1} />
        {op === "pin" && <Num label="PIN length" value={min} onChange={setMin} min={3} step={1} />}
        {op === "password" && <Num label="Length" value={min} onChange={setMin} min={8} step={1} />}
        {op === "passphrase" && <Num label="Words" value={min} onChange={setMin} min={2} step={1} />}
        {op === "passphrase" && <Field label="Separator"><input value={sep} onChange={(e) => setSep(e.target.value)} /></Field>}
        {op === "random-int" && <Num label="From" value={min} onChange={setMin} min={0} step={1} />}
        {op === "random-int" && <Num label="To" value={max} onChange={setMax} min={1} step={1} />}
        {op === "dice" && <Num label="Sides" value={sides} onChange={setSides} min={2} step={1} />}
      </div>
      {needsText && (
        <Field label={op === "team" ? "Names, one per line" : "Items, one per line"}>
          <textarea rows={6} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
        </Field>
      )}
      <div className="row">
        <Btn ghost onClick={() => setNonce((n) => n + 1)}>Generate again</Btn>
        <CopyBtn text={out} />
      </div>
      <Output value={out} rows={10} mono label="Result" />
    </div>
  );
}
