"use client";

import { useMemo, useState } from "react";
import { format as formatSql } from "sql-formatter";
import { js as bJs, css as bCss, html as bHtml } from "js-beautify";
import { XMLParser, XMLBuilder } from "fast-xml-parser";
import { parse as parseYaml, stringify as stringifyYaml } from "yaml";
import { parse as parseToml, stringify as stringifyToml } from "smol-toml";

type Field = { key: string; label: string; rows?: number; mono?: boolean; placeholder?: string; def?: string };
type Kind = { fields: Field[]; run: (v: Record<string, string>) => string };

const IN = (rows = 12, placeholder = ""): Field => ({ key: "input", label: "Input", rows, mono: true, placeholder });

function indentOf(raw: string, fallback = 2) {
  const m = raw.match(/\n( +)/);
  return m ? Math.max(1, m[1].length) : fallback;
}

function sortDeep(v: any): any {
  if (Array.isArray(v)) return v.map(sortDeep);
  if (v && typeof v === "object") {
    const out: any = {};
    for (const k of Object.keys(v).sort()) out[k] = sortDeep(v[k]);
    return out;
  }
  return v;
}

function toXml(v: any, name = "root"): string {
  if (Array.isArray(v)) return v.map((x) => toXml(x, name)).join("");
  if (v && typeof v === "object")
    return `<${name}>${Object.keys(v).map((k) => toXml(v[k], k)).join("")}</${name}>`;
  return `<${name}>${String(v ?? "")}</${name}>`;
}

function parseIni(raw: string) {
  const out: any = {};
  let cur = out;
  for (const line of raw.split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith(";") || t.startsWith("#")) continue;
    const sec = t.match(/^\[(.+)\]$/);
    if (sec) { cur = out[sec[1]] = out[sec[1]] || {}; continue; }
    const i = t.indexOf("=");
    if (i < 0) continue;
    cur[t.slice(0, i).trim()] = t.slice(i + 1).trim();
  }
  return out;
}

function toIni(o: any) {
  const flat: string[] = [];
  const secs: string[] = [];
  for (const k of Object.keys(o)) {
    if (o[k] && typeof o[k] === "object") {
      secs.push(`[${k}]\n${Object.entries(o[k]).map(([a, b]) => `${a}=${b}`).join("\n")}`);
    } else flat.push(`${k}=${o[k]}`);
  }
  return [...flat, ...secs].join("\n\n");
}

function lcsDiff(a: string[], b: string[]) {
  const n = a.length, m = b.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out: string[] = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) { out.push("  " + a[i]); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) { out.push("- " + a[i]); i++; }
    else { out.push("+ " + b[j]); j++; }
  }
  while (i < n) out.push("- " + a[i++]);
  while (j < m) out.push("+ " + b[j++]);
  return out.join("\n");
}

const STATUS: Record<string, string> = {
  "200": "OK", "201": "Created", "202": "Accepted", "204": "No Content", "301": "Moved Permanently",
  "302": "Found", "304": "Not Modified", "307": "Temporary Redirect", "308": "Permanent Redirect",
  "400": "Bad Request", "401": "Unauthorized", "403": "Forbidden", "404": "Not Found", "405": "Method Not Allowed",
  "409": "Conflict", "410": "Gone", "413": "Payload Too Large", "415": "Unsupported Media Type", "418": "I'm a teapot",
  "422": "Unprocessable Entity", "429": "Too Many Requests", "500": "Internal Server Error", "501": "Not Implemented",
  "502": "Bad Gateway", "503": "Service Unavailable", "504": "Gateway Timeout",
};

const MIME: Record<string, string> = {
  json: "application/json", js: "text/javascript", mjs: "text/javascript", css: "text/css", html: "text/html",
  htm: "text/html", txt: "text/plain", md: "text/markdown", csv: "text/csv", xml: "application/xml", svg: "image/svg+xml",
  png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp", avif: "image/avif",
  ico: "image/x-icon", pdf: "application/pdf", zip: "application/zip", gz: "application/gzip", tar: "application/x-tar",
  mp3: "audio/mpeg", wav: "audio/wav", ogg: "audio/ogg", mp4: "video/mp4", webm: "video/webm", mov: "video/quicktime",
  woff: "font/woff", woff2: "font/woff2", ttf: "font/ttf", otf: "font/otf", wasm: "application/wasm",
};

function b64url(s: string) {
  const p = s.replace(/-/g, "+").replace(/_/g, "/");
  const pad = p + "=".repeat((4 - (p.length % 4)) % 4);
  return decodeURIComponent(
    Array.from(atob(pad)).map((c) => "%" + c.charCodeAt(0).toString(16).padStart(2, "0")).join("")
  );
}

function cronText(expr: string) {
  const p = expr.trim().split(/\s+/);
  if (p.length < 5) throw new Error("A cron expression needs 5 fields: minute hour day-of-month month day-of-week");
  const [mi, ho, dom, mo, dow] = p;
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const days = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  const one = (f: string, unit: string, base = 0) => {
    if (f === "*") return `every ${unit}`;
    if (f.startsWith("*/")) return `every ${f.slice(2)} ${unit}s`;
    return f.split(",").map((x) => {
      const [a, b] = x.split("-");
      if (b) return `${unit} ${a} through ${b}`;
      return unit === "month" ? months[Number(a) - 1] ?? a : unit === "day" ? days[Number(a) % 7] ?? a : `${unit} ${a}`;
    }).join(", ");
  };
  const bits: string[] = [];
  bits.push(mi === "*" && ho === "*" ? "Every minute" : `At ${mi === "*" ? "every minute" : `minute ${mi}`}${ho === "*" ? "" : ` of hour ${ho}`}`);
  if (dom !== "*") bits.push(`on ${one(dom, "day")}`);
  if (mo !== "*") bits.push(`in ${one(mo, "month")}`);
  if (dow !== "*") bits.push(`on ${one(dow, "day")}`);
  return bits.join(", ") + ".";
}

const KINDS: Record<string, Kind> = {
  "json-pretty": { fields: [IN()], run: (v) => JSON.stringify(JSON.parse(v.input), null, 2) },
  "json-minify": { fields: [IN()], run: (v) => JSON.stringify(JSON.parse(v.input)) },
  "json-sort-keys": { fields: [IN()], run: (v) => JSON.stringify(sortDeep(JSON.parse(v.input)), null, 2) },
  "json-validate": { fields: [IN()], run: (v) => { JSON.parse(v.input); return "Valid JSON."; } },
  "json-to-yaml": { fields: [IN()], run: (v) => stringifyYaml(JSON.parse(v.input)) },
  "yaml-to-json": { fields: [IN()], run: (v) => JSON.stringify(parseYaml(v.input), null, 2) },
  "yaml-validate": { fields: [IN()], run: (v) => { parseYaml(v.input); return "Valid YAML."; } },
  "json-to-toml": { fields: [IN()], run: (v) => stringifyToml(JSON.parse(v.input)) },
  "toml-to-json": { fields: [IN()], run: (v) => JSON.stringify(parseToml(v.input), null, 2) },
  "json-to-xml": { fields: [IN()], run: (v) => { const o = JSON.parse(v.input); const k = Object.keys(o)[0]; return `<?xml version="1.0" encoding="UTF-8"?>\n${toXml(k ? o[k] : o, k || "root")}`; } },
  "xml-to-json": { fields: [IN()], run: (v) => JSON.stringify(new XMLParser({ ignoreAttributes: false }).parse(v.input), null, 2) },
  "xml-pretty": { fields: [IN()], run: (v) => new XMLBuilder({ ignoreAttributes: false, format: true, indentBy: "  " }).build(new XMLParser({ ignoreAttributes: false }).parse(v.input)) },
  "xml-minify": { fields: [IN()], run: (v) => v.input.replace(/>\s+</g, "><").trim() },
  "json-escape": { fields: [IN()], run: (v) => JSON.stringify(v.input).slice(1, -1) },
  "json-unescape": { fields: [IN()], run: (v) => JSON.parse(`"${v.input.replace(/"/g, '\\"')}"`) },
  "env-to-json": { fields: [IN()], run: (v) => JSON.stringify(Object.fromEntries(v.input.split(/\r?\n/).filter((l) => l.includes("=") && !l.trim().startsWith("#")).map((l) => { const i = l.indexOf("="); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; })), null, 2) },
  "json-to-env": { fields: [IN()], run: (v) => Object.entries(JSON.parse(v.input)).map(([k, x]) => `${k}=${typeof x === "string" ? x : JSON.stringify(x)}`).join("\n") },
  "ini-to-json": { fields: [IN()], run: (v) => JSON.stringify(parseIni(v.input), null, 2) },
  "json-to-ini": { fields: [IN()], run: (v) => toIni(JSON.parse(v.input)) },
  "sql-format": { fields: [IN()], run: (v) => formatSql(v.input, { keywordCase: "upper" }) },
  "sql-minify": { fields: [IN()], run: (v) => v.input.replace(/--[^\n]*/g, " ").replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\s+/g, " ").trim() },
  "html-pretty": { fields: [IN()], run: (v) => bHtml(v.input, { indent_size: 2, wrap_line_length: 0 }) },
  "html-minify": { fields: [IN()], run: (v) => v.input.replace(/<!--(?!\[if)[\s\S]*?-->/g, "").replace(/>\s+</g, "><").replace(/\s{2,}/g, " ").trim() },
  "css-pretty": { fields: [IN()], run: (v) => bCss(v.input, { indent_size: 2 }) },
  "css-minify": { fields: [IN()], run: (v) => v.input.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ").replace(/\s*([{}:;,>])\s*/g, "$1").replace(/;}/g, "}").trim() },
  "js-pretty": { fields: [IN()], run: (v) => bJs(v.input, { indent_size: 2 }) },
  "js-minify": { fields: [IN()], run: (v) => v.input.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/[^\n]*/g, "$1").replace(/\s+/g, " ").replace(/\s*([{};:,=+\-*/()<>])\s*/g, "$1").trim() },
  "regex-test": { fields: [{ key: "pattern", label: "Pattern", rows: 2, mono: true, placeholder: "\\bword\\b" }, { key: "flags", label: "Flags", rows: 1, mono: true, def: "g" }, IN()], run: (v) => { const re = new RegExp(v.pattern, v.flags.includes("g") ? v.flags : v.flags + "g"); const rows = Array.from(v.input.matchAll(re)); if (!rows.length) return "No matches."; return `${rows.length} match(es)\n\n` + rows.map((m) => `index ${m.index}: ${JSON.stringify(m[0])}${m.length > 1 ? `\n  groups: ${JSON.stringify(m.slice(1))}` : ""}`).join("\n"); } },
  "regex-replace": { fields: [{ key: "pattern", label: "Pattern", rows: 2, mono: true }, { key: "flags", label: "Flags", rows: 1, mono: true, def: "g" }, { key: "repl", label: "Replacement", rows: 1, mono: true }, IN()], run: (v) => v.input.replace(new RegExp(v.pattern, v.flags), v.repl) },
  "regex-extract": { fields: [{ key: "pattern", label: "Pattern", rows: 2, mono: true }, { key: "flags", label: "Flags", rows: 1, mono: true, def: "g" }, IN()], run: (v) => { const rows = Array.from(v.input.matchAll(new RegExp(v.pattern, v.flags.includes("g") ? v.flags : v.flags + "g"))); return rows.length ? rows.map((m) => m[1] ?? m[0]).join("\n") : "No matches."; } },
  "jwt-decode": { fields: [IN(6, "eyJhbGciOi...")], run: (v) => { const p = v.input.trim().split("."); if (p.length < 2) throw new Error("Not a JWT"); const head = JSON.parse(b64url(p[0])); const body = JSON.parse(b64url(p[1])); const lines = [`HEADER\n${JSON.stringify(head, null, 2)}`, `PAYLOAD\n${JSON.stringify(body, null, 2)}`]; if (typeof body.exp === "number") { const d = new Date(body.exp * 1000); lines.push(`EXPIRES\n${d.toISOString()} (${d.getTime() < Date.now() ? "expired" : "still valid"})`); } return lines.join("\n\n"); } },
  "cron-describe": { fields: [IN(1, "*/5 * * * *")], run: (v) => cronText(v.input) },
  "http-status": { fields: [{ key: "input", label: "Code or partial name", rows: 1, mono: true, placeholder: "404" }], run: (v) => { const q = v.input.trim().toLowerCase(); const hits = Object.entries(STATUS).filter(([c, t]) => c.startsWith(q) || t.toLowerCase().includes(q)); if (!hits.length) throw new Error("No matching status code"); return hits.map(([c, t]) => `${c} ${t}`).join("\n"); } },
  "mime-type": { fields: [{ key: "input", label: "Extension", rows: 1, mono: true, placeholder: "webp" }], run: (v) => { const e = v.input.trim().replace(/^\./, "").toLowerCase(); const t = MIME[e]; if (!t) throw new Error("Unknown extension"); return `${e} -> ${t}`; } },
  "curl-to-fetch": { fields: [IN(6, "curl https://api.example.com -H 'Accept: application/json'")], run: (v) => { const url = v.input.match(/curl\s+(?:-X\s+\w+\s+)?['"]?([^\s'"]+)/i)?.[1]; if (!url) throw new Error("No URL found"); const method = v.input.match(/-X\s+(\w+)/i)?.[1]?.toUpperCase() ?? (/-d\b|--data/.test(v.input) ? "POST" : "GET"); const headers = Array.from(v.input.matchAll(/-H\s+['"]([^'"]+)['"]/g)).map((m) => m[1]); const body = v.input.match(/(?:-d|--data(?:-raw)?)\s+['"]([\s\S]*?)['"]/)?.[1]; const h = headers.length ? `,\n    headers: {\n${headers.map((x) => { const i = x.indexOf(":"); return `      "${x.slice(0, i).trim()}": "${x.slice(i + 1).trim().replace(/"/g, '\\"')}"`; }).join(",\n")}\n    }` : ""; const b = body ? `,\n    body: ${JSON.stringify(body)}` : ""; return `const res = await fetch(${JSON.stringify(url)}, {\n    method: "${method}"${h}${b}\n  });\n\nconst data = await res.json();\nconsole.log(data);`; } },
  "ua-parse": { fields: [IN(3, "Mozilla/5.0 ...")], run: (v) => { const s = v.input; const out = [`Browser: ${/Edg\//.test(s) ? "Edge" : /OPR\//.test(s) ? "Opera" : /Firefox\//.test(s) ? "Firefox" : /Chrome\//.test(s) ? "Chrome" : /Safari\//.test(s) ? "Safari" : "unknown"}`, `Engine: ${/Gecko\//.test(s) ? "Gecko" : /AppleWebKit/.test(s) ? "WebKit/Blink" : "unknown"}`, `OS: ${/Windows NT 10/.test(s) ? "Windows 10/11" : /Windows/.test(s) ? "Windows" : /Mac OS X/.test(s) ? "macOS" : /Android/.test(s) ? "Android" : /iPhone|iPad/.test(s) ? "iOS" : /Linux/.test(s) ? "Linux" : "unknown"}`, `Mobile: ${/Mobile|Android|iPhone/.test(s) ? "yes" : "no"}`]; return out.join("\n"); } },
  "uuid-v4": { fields: [], run: () => crypto.randomUUID() },
  "uuid-v7": { fields: [], run: () => { const b = crypto.getRandomValues(new Uint8Array(16)); const t = Date.now(); for (let i = 5; i >= 0; i--) { b[i] = t / Math.pow(256, 5 - i) & 0xff; } b[6] = (b[6] & 0x0f) | 0x70; b[8] = (b[8] & 0x3f) | 0x80; const h = Array.from(b).map((x) => x.toString(16).padStart(2, "0")).join(""); return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`; } },
  "nanoid": { fields: [{ key: "input", label: "Length", rows: 1, mono: true, def: "21" }], run: (v) => { const a = "useandom-26T198340PX75pxJACKVERYMINDBUSHWOLF_GQZbfghjklqvwyzrict"; const n = Math.min(256, Math.max(4, Number(v.input) || 21)); return Array.from(crypto.getRandomValues(new Uint8Array(n))).map((x) => a[x & 63]).join(""); } },
  "ulid": { fields: [], run: () => { const a = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"; const t = Date.now(); let out = ""; for (let i = 9; i >= 0; i--) { out = a[Math.floor(t / Math.pow(32, i)) % 32] + out; } return out + Array.from(crypto.getRandomValues(new Uint8Array(16))).map((x) => a[x % 32]).join(""); } },
  "text-diff": { fields: [{ key: "a", label: "Original", rows: 8, mono: true }, { key: "b", label: "Changed", rows: 8, mono: true }], run: (v) => lcsDiff(v.a.split(/\r?\n/), v.b.split(/\r?\n/)) },
};

export function DevFamily({ config }: { config: { kind: string } }) {
  const kind = KINDS[config.kind];
  const [vals, setVals] = useState<Record<string, string>>(() =>
    Object.fromEntries((kind?.fields ?? []).map((f) => [f.key, f.def ?? ""]))
  );

  const result = useMemo(() => {
    if (!kind) return { out: "", err: "Unknown tool" };
    try {
      return { out: kind.run(vals), err: "" };
    } catch (e: any) {
      return { out: "", err: e?.message ?? String(e) };
    }
  }, [kind, vals]);

  if (!kind) return <p className="note-box">Unknown developer tool.</p>;

  return (
    <div className="stack">
      {kind.fields.map((f) => (
        <label key={f.key} className="field">
          <span>{f.label}</span>
          <textarea
            rows={f.rows ?? 12}
            value={vals[f.key] ?? ""}
            placeholder={f.placeholder}
            spellCheck={false}
            onChange={(e) => setVals((p) => ({ ...p, [f.key]: e.target.value }))}
            className={f.mono ? "mono" : undefined}
            style={{ width: "100%", resize: "vertical", fontFamily: f.mono ? "ui-monospace, monospace" : undefined }}
          />
        </label>
      ))}
      {result.err && <p className="note-box">{result.err}</p>}
      {result.out && (
        <div className="stack">
          <div className="row">
            <button
              className="btn"
              onClick={() => navigator.clipboard?.writeText(result.out)}
            >
              Copy
            </button>
          </div>
          <pre className="mono" style={{ whiteSpace: "pre-wrap", wordBreak: "break-word", margin: 0 }}>
            {result.out}
          </pre>
        </div>
      )}
    </div>
  );
}

export default DevFamily;
