"use client";

import { useMemo, useState } from "react";
import { ErrorNote, Field, Output } from "../ui";

export type DataOpId =
  | "json-minify" | "json-sort" | "json-flatten" | "json-unflatten" | "json-escape"
  | "json-unescape" | "json-keys" | "json-values" | "json-count" | "json-validate"
  | "json-to-csv" | "csv-to-json" | "json-to-ts" | "json-to-sql" | "csv-to-sql"
  | "csv-to-tsv" | "tsv-to-csv" | "csv-to-pipe" | "pipe-to-csv" | "json-to-yaml" | "yaml-to-json";

export type DataFamilyConfig = { op: DataOpId; sep?: string };

const deepSort = (v: unknown): unknown =>
  Array.isArray(v) ? v.map(deepSort)
  : v && typeof v === "object" ? Object.fromEntries(Object.entries(v as object).sort(([a], [b]) => a.localeCompare(b)).map(([k, x]) => [k, deepSort(x)]))
  : v;

const flatten = (v: unknown, p = ""): Record<string, unknown> =>
  v && typeof v === "object" && !Array.isArray(v)
    ? Object.entries(v as object).reduce<Record<string, unknown>>((acc, [k, x]) => Object.assign(acc, flatten(x, p ? `${p}.${k}` : k)), {})
    : { [p]: v };

const unflatten = (obj: Record<string, unknown>) => {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    const parts = k.split(".");
    let cur = out;
    parts.forEach((part, i) => {
      if (i === parts.length - 1) cur[part] = v;
      else cur = (cur[part] ??= {}) as Record<string, unknown>;
    });
  }
  return out;
};

const parseCsv = (s: string, d: string) => {
  const rows: string[][] = [];
  let row: string[] = [];
  let f = "";
  let q = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (c === '"') {
        if (s[i + 1] === '"') {
          f += '"';
          i++;
        } else q = false;
      } else f += c;
    } else if (c === '"') q = true;
    else if (c === d) {
      row.push(f);
      f = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && s[i + 1] === "\n") i++;
      row.push(f);
      rows.push(row);
      row = [];
      f = "";
    } else f += c;
  }
  if (f || row.length) {
    row.push(f);
    rows.push(row);
  }
  return rows.filter((r) => r.some((x) => x !== ""));
};

const toCsv = (rows: unknown[][], d: string) =>
  rows.map((r) => r.map((c) => {
    const s = c == null ? "" : typeof c === "object" ? JSON.stringify(c) : String(c);
    return s.includes(d) || /["\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }).join(d)).join("\n");

const tsType = (v: unknown): string =>
  v === null ? "null" : Array.isArray(v) ? `${tsType(v[0])}[]` : typeof v === "number" ? "number" : typeof v === "boolean" ? "boolean" : typeof v === "object" ? "Record<string, unknown>" : "string";

const yamlToJson = (s: string) => {
  const root: Record<string, unknown> = {};
  const stack: [number, Record<string, unknown>][] = [[-1, root]];
  for (const raw of s.split(/\r?\n/)) {
    if (!raw.trim() || raw.trim().startsWith("#")) continue;
    const indent = raw.length - raw.trimStart().length;
    const m = raw.trim().match(/^([^:]+):\s*(.*)$/);
    if (!m) continue;
    while (stack.length > 1 && indent <= stack[stack.length - 1][0]) stack.pop();
    const parent = stack[stack.length - 1][1];
    const key = m[1].trim();
    const val = m[2].trim();
    if (!val) {
      const child: Record<string, unknown> = {};
      parent[key] = child;
      stack.push([indent, child]);
    } else parent[key] = /^-?\d+(\.\d+)?$/.test(val) ? Number(val) : val === "true" ? true : val === "false" ? false : val.replace(/^["']|["']$/g, "");
  }
  return root;
};

const jsonToYaml = (v: unknown, indent = 0): string => {
  const pad = " ".repeat(indent);
  if (v && typeof v === "object" && !Array.isArray(v))
    return Object.entries(v as object).map(([k, x]) =>
      x && typeof x === "object" ? `${pad}${k}:\n${jsonToYaml(x, indent + 2)}` : `${pad}${k}: ${String(x)}`).join("\n");
  if (Array.isArray(v)) return v.map((x) => `${pad}- ${typeof x === "object" ? JSON.stringify(x) : String(x)}`).join("\n");
  return `${pad}${String(v)}`;
};

const RUN: Record<DataOpId, (t: string, sep: string) => string> = {
  "json-minify": (t) => JSON.stringify(JSON.parse(t)),
  "json-sort": (t) => JSON.stringify(deepSort(JSON.parse(t)), null, 2),
  "json-flatten": (t) => JSON.stringify(flatten(JSON.parse(t)), null, 2),
  "json-unflatten": (t) => JSON.stringify(unflatten(JSON.parse(t)), null, 2),
  "json-escape": (t) => JSON.stringify(t),
  "json-unescape": (t) => String(JSON.parse(t)),
  "json-keys": (t) => [...new Set(Object.keys(JSON.parse(t)))].join("\n"),
  "json-values": (t) => Object.values(JSON.parse(t)).map((x) => (typeof x === "object" ? JSON.stringify(x) : String(x))).join("\n"),
  "json-count": (t) => {
    const v = JSON.parse(t);
    const keys = v && typeof v === "object" ? Object.keys(v).length : 0;
    return `Top-level entries: ${keys}\nSize: ${t.length} chars\nDepth: ${JSON.stringify(v).split("").filter((c) => c === "{").length}`;
  },
  "json-validate": (t) => {
    try {
      JSON.parse(t);
      return "Valid JSON.";
    } catch (e) {
      return `Invalid: ${(e as Error).message}`;
    }
  },
  "json-to-csv": (t, sep) => {
    const v = JSON.parse(t);
    const arr = Array.isArray(v) ? v : [v];
    const cols = [...new Set(arr.flatMap((x) => (x && typeof x === "object" ? Object.keys(x) : [])))];
    return toCsv([cols, ...arr.map((x) => cols.map((c) => (x as Record<string, unknown>)?.[c]))], sep);
  },
  "csv-to-json": (t, sep) => {
    const rows = parseCsv(t, sep);
    const [keys, ...rest] = rows;
    return JSON.stringify(rest.map((r) => Object.fromEntries(keys.map((k, i) => [k, r[i] ?? ""]))), null, 2);
  },
  "json-to-ts": (t) => {
    const v = JSON.parse(t);
    const name = "Root";
    const shape = (o: Record<string, unknown>, pad: string) =>
      Object.entries(o).map(([k, x]) => `${pad}${k}: ${tsType(x)};`).join("\n");
    return Array.isArray(v) ? `type ${name} = ${shape(v[0] ?? {}, "  ")}\n` : `interface ${name} {\n${shape(v, "  ")}\n}`;
  },
  "json-to-sql": (t) => {
    const v = JSON.parse(t);
    const arr = Array.isArray(v) ? v : [v];
    const cols = Object.keys(arr[0] ?? {});
    const esc = (x: unknown) => (typeof x === "number" ? String(x) : `'${String(x ?? "").replace(/'/g, "''")}'`);
    return `INSERT INTO table_name (${cols.join(", ")}) VALUES\n${arr.map((r) => `(${cols.map((c) => esc((r as Record<string, unknown>)[c])).join(", ")})`).join(",\n")};`;
  },
  "csv-to-sql": (t, sep) => {
    const rows = parseCsv(t, sep);
    const [cols, ...rest] = rows;
    const esc = (x: string) => (/^-?\d+(\.\d+)?$/.test(x) ? x : `'${x.replace(/'/g, "''")}'`);
    return `INSERT INTO table_name (${cols.join(", ")}) VALUES\n${rest.map((r) => `(${r.map(esc).join(", ")})`).join(",\n")};`;
  },
  "csv-to-tsv": (t, sep) => toCsv(parseCsv(t, sep), "\t"),
  "tsv-to-csv": (t, sep) => toCsv(parseCsv(t, "\t"), sep),
  "csv-to-pipe": (t, sep) => toCsv(parseCsv(t, sep), "|"),
  "pipe-to-csv": (t, sep) => toCsv(parseCsv(t, "|"), sep),
  "json-to-yaml": (t) => jsonToYaml(JSON.parse(t)),
  "yaml-to-json": (t) => JSON.stringify(yamlToJson(t), null, 2),
};

export function DataFamily({ config }: { config: DataFamilyConfig }) {
  const [text, setText] = useState("");
  const [sep, setSep] = useState(config.sep ?? ",");
  const r = useMemo(() => {
    if (!text.trim()) return { out: "", err: "" };
    try {
      return { out: RUN[config.op](text, sep), err: "" };
    } catch (e) {
      return { out: "", err: (e as Error).message };
    }
  }, [text, sep, config.op]);
  return (
    <div className="stack">
      <Field label="Input">
        <textarea className="mono" rows={10} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
      </Field>
      {r.err && <ErrorNote>{r.err}</ErrorNote>}
      <Output value={r.out} rows={10} mono label="Result" />
    </div>
  );
}
