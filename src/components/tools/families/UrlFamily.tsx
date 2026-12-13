"use client";

import { useMemo, useState } from "react";
import { ErrorNote, Field, Output } from "../ui";

export type UrlOpId = "parse" | "clean" | "query-parse" | "query-build" | "utm";
export type UrlFamilyConfig = { op: UrlOpId };

const TRACKING = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "fbclid", "gclid", "msclkid", "ref", "mc_cid", "mc_eid"];

export function UrlFamily({ config }: { config: UrlFamilyConfig }) {
  const [input, setInput] = useState("");
  const [extra, setExtra] = useState("");

  const r = useMemo(() => {
    if (!input.trim()) return { out: "", err: "" };
    try {
      if (config.op === "query-build") {
        const lines = input.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
        const params = new URLSearchParams();
        for (const line of lines) {
          const i = line.indexOf("=");
          if (i < 0) params.append(line, "");
          else params.append(line.slice(0, i).trim(), line.slice(i + 1).trim());
        }
        return { out: `?${params.toString()}`, err: "" };
      }
      const url = new URL(input.trim().startsWith("http") ? input.trim() : `https://${input.trim()}`);
      if (config.op === "clean") {
        const removed: string[] = [];
        for (const k of [...url.searchParams.keys()]) {
          if (TRACKING.includes(k.toLowerCase())) {
            removed.push(k);
            url.searchParams.delete(k);
          }
        }
        return { out: `${url.toString()}\n\nRemoved: ${removed.join(", ") || "nothing"}`, err: "" };
      }
      if (config.op === "query-parse") {
        const rows = [...url.searchParams.entries()];
        return { out: rows.length ? rows.map(([k, v]) => `${k} = ${v}`).join("\n") : "No query parameters.", err: "" };
      }
      if (config.op === "utm") {
        const params = new URLSearchParams(extra);
        const p = url.searchParams;
        for (const [k, v] of params.entries()) p.set(k, v);
        return { out: url.toString(), err: "" };
      }
      return {
        out: [
          `Protocol: ${url.protocol}`,
          `Host: ${url.hostname}`,
          `Port: ${url.port || "(default)"}`,
          `Path: ${url.pathname}`,
          `Query: ${url.search || "(none)"}`,
          `Fragment: ${url.hash || "(none)"}`,
          `Params: ${[...url.searchParams.keys()].length}`,
        ].join("\n"),
        err: "",
      };
    } catch {
      return { out: "", err: "That does not parse as a URL." };
    }
  }, [input, extra, config.op]);

  return (
    <div className="stack">
      <Field label={config.op === "query-build" ? "key=value per line" : config.op === "utm" ? "URL" : "URL"}>
        {config.op === "query-build" ? (
          <textarea className="mono" rows={6} value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} />
        ) : (
          <input className="mono" value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} />
        )}
      </Field>
      {config.op === "utm" && (
        <Field label="Campaign parameters (key=value per line)">
          <textarea className="mono" rows={4} value={extra} onChange={(e) => setExtra(e.target.value)} spellCheck={false} />
        </Field>
      )}
      {r.err && <ErrorNote>{r.err}</ErrorNote>}
      <Output value={r.out} rows={8} mono label="Result" />
    </div>
  );
}
