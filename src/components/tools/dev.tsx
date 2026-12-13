"use client";

import { useEffect, useMemo, useState } from "react";
import { Btn, Check, CopyBtn, ErrorNote, Field, Num, Output, Sel, Seg } from "./ui";

const sortKeys = (v: unknown): unknown =>
  Array.isArray(v)
    ? v.map(sortKeys)
    : v && typeof v === "object"
      ? Object.fromEntries(Object.entries(v as object).sort(([a], [b]) => a.localeCompare(b)).map(([k, x]) => [k, sortKeys(x)]))
      : v;

export function JsonFormatter() {
  const [t, setT] = useState("");
  const [mode, setMode] = useState<"format" | "minify">("format");
  const [indent, setIndent] = useState("2");
  const [sort, setSort] = useState(false);
  const r = useMemo(() => {
    if (!t.trim()) return { out: "", err: "" };
    try {
      let v: unknown = JSON.parse(t);
      if (sort) v = sortKeys(v);
      return { out: mode === "minify" ? JSON.stringify(v) : JSON.stringify(v, null, indent === "tab" ? "\t" : Number(indent)), err: "" };
    } catch (e) {
      return { out: "", err: (e as Error).message };
    }
  }, [t, mode, indent, sort]);
  return (
    <div className="stack">
      <Field label="JSON">
        <textarea className="mono" rows={10} value={t} onChange={(e) => setT(e.target.value)} placeholder='{"name": "Toolbox", "free": true}' spellCheck={false} />
      </Field>
      <div className="row">
        <Seg label="Output" value={mode} onChange={setMode} options={[["format", "Format"], ["minify", "Minify"]]} />
        {mode === "format" && <Sel label="Indent" value={indent} onChange={setIndent} options={[["2", "2 spaces"], ["4", "4 spaces"], ["tab", "Tab"]]} />}
        <Check label="Sort keys" checked={sort} onChange={setSort} />
      </div>
      {r.err ? <ErrorNote>Invalid JSON: {r.err}</ErrorNote> : t.trim() ? <p className="note-box ok">Valid JSON</p> : null}
      <Output value={r.out} rows={10} mono />
    </div>
  );
}

const b64enc = (s: string) => {
  let bin = "";
  new TextEncoder().encode(s).forEach((x) => (bin += String.fromCharCode(x)));
  return btoa(bin);
};
const b64dec = (s: string) => {
  const bin = atob(s.replace(/\s/g, "").replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
};

export function Base64Tool() {
  const [t, setT] = useState("");
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const r = useMemo(() => {
    if (!t) return { out: "", err: "" };
    try {
      return { out: mode === "encode" ? b64enc(t) : b64dec(t), err: "" };
    } catch {
      return { out: "", err: "This is not valid Base64." };
    }
  }, [t, mode]);
  return (
    <div className="stack">
      <Seg label="Direction" value={mode} onChange={setMode} options={[["encode", "Encode"], ["decode", "Decode"]]} />
      <Field label={mode === "encode" ? "Text to encode" : "Base64 to decode"}>
        <textarea className="mono" rows={7} value={t} onChange={(e) => setT(e.target.value)} spellCheck={false} />
      </Field>
      {r.err && <ErrorNote>{r.err}</ErrorNote>}
      <Output value={r.out} rows={7} mono />
    </div>
  );
}

export function UrlEncoder() {
  const [t, setT] = useState("");
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [full, setFull] = useState(false);
  const r = useMemo(() => {
    if (!t) return { out: "", err: "" };
    try {
      const f = mode === "encode" ? (full ? encodeURI : encodeURIComponent) : full ? decodeURI : decodeURIComponent;
      return { out: f(t), err: "" };
    } catch {
      return { out: "", err: "This text contains an invalid percent sequence." };
    }
  }, [t, mode, full]);
  return (
    <div className="stack">
      <div className="row">
        <Seg label="Direction" value={mode} onChange={setMode} options={[["encode", "Encode"], ["decode", "Decode"]]} />
        <Check label="Whole URL (keep : / ? & = intact)" checked={full} onChange={setFull} />
      </div>
      <Field label={mode === "encode" ? "Text or URL" : "Encoded text"}>
        <textarea className="mono" rows={6} value={t} onChange={(e) => setT(e.target.value)} spellCheck={false} />
      </Field>
      {r.err && <ErrorNote>{r.err}</ErrorNote>}
      <Output value={r.out} rows={6} mono />
    </div>
  );
}

const ALGOS = ["SHA-1", "SHA-256", "SHA-384", "SHA-512"];

export function HashGenerator() {
  const [t, setT] = useState("");
  const [h, setH] = useState<Record<string, string>>({});
  useEffect(() => {
    let live = true;
    (async () => {
      const data = new TextEncoder().encode(t);
      const res: Record<string, string> = {};
      for (const a of ALGOS) {
        const d = await crypto.subtle.digest(a, data);
        res[a] = Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, "0")).join("");
      }
      if (live) setH(res);
    })();
    return () => { live = false; };
  }, [t]);
  return (
    <div className="stack">
      <Field label="Text to hash">
        <textarea rows={5} value={t} onChange={(e) => setT(e.target.value)} placeholder="Type or paste text here" />
      </Field>
      {t && ALGOS.map((a) => (
        <div className="kv" key={a}>
          <span className="kv-key">{a}</span>
          <code className="kv-val">{h[a] ?? ""}</code>
          <CopyBtn text={h[a] ?? ""} />
        </div>
      ))}
    </div>
  );
}

export function UuidGenerator() {
  const [count, setCount] = useState("5");
  const [upper, setUpper] = useState(false);
  const [nonce, setNonce] = useState(0);
  const [out, setOut] = useState("");
  useEffect(() => {
    const n = Math.min(500, Math.max(1, Math.floor(Number(count) || 1)));
    const ids = Array.from({ length: n }, () => crypto.randomUUID());
    setOut((upper ? ids.map((x) => x.toUpperCase()) : ids).join("\n"));
  }, [count, upper, nonce]);
  return (
    <div className="stack">
      <div className="row">
        <Num label="How many" value={count} onChange={setCount} min={1} step={1} />
        <Check label="Upper case" checked={upper} onChange={setUpper} />
        <Btn onClick={() => setNonce((n) => n + 1)}>Generate again</Btn>
      </div>
      <Output value={out} rows={10} mono />
    </div>
  );
}

const pad = (n: number) => String(n).padStart(2, "0");

export function TimestampConverter() {
  const [ts, setTs] = useState("");
  const [dt, setDt] = useState("");
  const [now, setNow] = useState(0);
  useEffect(() => {
    setNow(Date.now());
    const i = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(i);
  }, []);
  const parsed = useMemo(() => {
    const v = ts.trim();
    if (!/^-?\d+(\.\d+)?$/.test(v)) return null;
    const n = Number(v);
    const d = new Date(Math.abs(n) > 1e11 ? n : n * 1000);
    return Number.isNaN(d.getTime()) ? null : d;
  }, [ts]);
  const fromDate = useMemo(() => {
    if (!dt) return null;
    const d = new Date(dt);
    return Number.isNaN(d.getTime()) ? null : d;
  }, [dt]);
  const nowSec = now ? String(Math.floor(now / 1000)) : "";
  return (
    <div className="stack">
      <div className="kv">
        <span className="kv-key">Now (Unix)</span>
        <code className="kv-val">{nowSec || "…"}</code>
        <Btn ghost small disabled={!nowSec} onClick={() => setTs(nowSec)}>Use now</Btn>
      </div>
      <div className="cols">
        <div className="stack">
          <Field label="Timestamp to date" hint="Seconds or milliseconds are detected automatically.">
            <input type="text" inputMode="numeric" value={ts} onChange={(e) => setTs(e.target.value)} placeholder="1767225600" />
          </Field>
          {ts.trim() && !parsed && <ErrorNote>That is not a valid timestamp.</ErrorNote>}
          {parsed && (
            <>
              <div className="kv"><span className="kv-key">Local</span><code className="kv-val">{parsed.toString()}</code><CopyBtn text={parsed.toString()} /></div>
              <div className="kv"><span className="kv-key">UTC</span><code className="kv-val">{parsed.toUTCString()}</code><CopyBtn text={parsed.toUTCString()} /></div>
              <div className="kv"><span className="kv-key">ISO 8601</span><code className="kv-val">{parsed.toISOString()}</code><CopyBtn text={parsed.toISOString()} /></div>
            </>
          )}
        </div>
        <div className="stack">
          <Field label="Date to timestamp" hint="Uses your local time zone.">
            <input type="datetime-local" step={1} value={dt} onChange={(e) => setDt(e.target.value)} />
          </Field>
          {fromDate && (
            <>
              <div className="kv"><span className="kv-key">Seconds</span><code className="kv-val">{Math.floor(fromDate.getTime() / 1000)}</code><CopyBtn text={String(Math.floor(fromDate.getTime() / 1000))} /></div>
              <div className="kv"><span className="kv-key">Milliseconds</span><code className="kv-val">{fromDate.getTime()}</code><CopyBtn text={String(fromDate.getTime())} /></div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const b64url = (s: string) => {
  const p = s.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(p + "=".repeat((4 - (p.length % 4)) % 4));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
};

export function JwtDecoder() {
  const [t, setT] = useState("");
  const r = useMemo(() => {
    const v = t.trim();
    if (!v) return null;
    try {
      const parts = v.split(".");
      if (parts.length < 2) throw new Error("A JWT has three parts separated by dots.");
      const header = JSON.parse(b64url(parts[0]));
      const payload = JSON.parse(b64url(parts[1]));
      return { header, payload, err: "" };
    } catch (e) {
      return { header: null, payload: null, err: (e as Error).message || "Could not decode this token." };
    }
  }, [t]);
  const dates = r?.payload
    ? (["iat", "nbf", "exp"] as const).filter((k) => typeof r.payload[k] === "number").map((k) => [k, new Date(r.payload[k] * 1000).toString()] as const)
    : [];
  return (
    <div className="stack">
      <Field label="Token">
        <textarea className="mono" rows={5} value={t} onChange={(e) => setT(e.target.value)} placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." spellCheck={false} />
      </Field>
      {r?.err && <ErrorNote>{r.err}</ErrorNote>}
      {r && !r.err && (
        <>
          <Output value={JSON.stringify(r.header, null, 2)} label="Header" rows={5} mono />
          <Output value={JSON.stringify(r.payload, null, 2)} label="Payload" rows={9} mono />
          {dates.length > 0 && (
            <div className="stack">
              {dates.map(([k, v]) => (
                <div className="kv" key={k}><span className="kv-key">{k === "iat" ? "Issued" : k === "nbf" ? "Not before" : "Expires"}</span><code className="kv-val">{v}</code><span /></div>
              ))}
            </div>
          )}
          <p className="field-hint">This tool only decodes the token. It does not check the signature, so do not treat the contents as trusted.</p>
        </>
      )}
    </div>
  );
}

export function RegexTester() {
  const [p, setP] = useState("");
  const [flags, setFlags] = useState("g");
  const [t, setT] = useState("");
  const r = useMemo(() => {
    if (!p) return { m: [] as RegExpMatchArray[], err: "" };
    try {
      const re = new RegExp(p, flags.includes("g") ? flags : flags + "g");
      return { m: [...t.matchAll(re)].slice(0, 500), err: "" };
    } catch (e) {
      return { m: [] as RegExpMatchArray[], err: (e as Error).message };
    }
  }, [p, flags, t]);
  return (
    <div className="stack">
      <div className="cols">
        <Field label="Pattern"><input className="mono" type="text" value={p} onChange={(e) => setP(e.target.value)} placeholder="(\d{3})-(\d{4})" spellCheck={false} /></Field>
        <Field label="Flags" hint="g i m s u y. All matches are always listed."><input className="mono" type="text" value={flags} onChange={(e) => setFlags(e.target.value)} spellCheck={false} /></Field>
      </div>
      <Field label="Text to test">
        <textarea className="mono" rows={7} value={t} onChange={(e) => setT(e.target.value)} spellCheck={false} />
      </Field>
      {r.err && <ErrorNote>{r.err}</ErrorNote>}
      {p && !r.err && (
        <div className="stack">
          <p className="field-label" aria-live="polite">{r.m.length} match{r.m.length === 1 ? "" : "es"}{r.m.length === 500 ? " (showing the first 500)" : ""}</p>
          {r.m.length > 0 && (
            <ol className="matches">
              {r.m.map((m, i) => (
                <li key={i}>
                  <code>{m[0] === "" ? "(empty match)" : m[0]}</code>
                  <span className="muted"> at position {m.index}</span>
                  {m.length > 1 && (
                    <div className="muted">Groups: {m.slice(1).map((g, j) => <code key={j}>{g === undefined ? "undefined" : g === "" ? "(empty)" : g}</code>)}</div>
                  )}
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    </div>
  );
}
