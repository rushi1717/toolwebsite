"use client";

import { useEffect, useMemo, useState } from "react";
import { Btn, CopyBtn, ErrorNote, Field, Output } from "../ui";

export type CryptoOpId =
  | "aes-encrypt" | "aes-decrypt" | "redact-emails" | "redact-phones" | "redact-cards"
  | "entropy" | "strength" | "secret-hex" | "secret-base64" | "totp";

export type CryptoFamilyConfig = { op: CryptoOpId };

const b64 = (b: Uint8Array) => btoa(String.fromCharCode(...b));
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

const derive = async (pass: string, salt: Uint8Array) => {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(pass), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt: salt as unknown as BufferSource, iterations: 150000, hash: "SHA-256" }, key, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
};

const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const b32dec = (s: string) => {
  let bits = 0;
  let val = 0;
  const out: number[] = [];
  for (const c of s.toUpperCase().replace(/=+$/, "").replace(/\s/g, "")) {
    const i = B32.indexOf(c);
    if (i < 0) continue;
    val = (val << 5) | i;
    bits += 5;
    if (bits >= 8) {
      out.push((val >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return new Uint8Array(out);
};

export function CryptoFamily({ config }: { config: CryptoFamilyConfig }) {
  const [text, setText] = useState("");
  const [pass, setPass] = useState("");
  const [out, setOut] = useState("");
  const [err, setErr] = useState("");

  const staticOut = useMemo(() => {
    if (config.op === "redact-emails") return text.replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, "[email]");
    if (config.op === "redact-phones") return text.replace(/\+?\d[\d\s().-]{7,}\d/g, "[phone]");
    if (config.op === "redact-cards") return text.replace(/\b(?:\d[ -]?){13,19}\b/g, "[card]");
    if (config.op === "entropy") {
      const set = new Set(text).size;
      return text ? `Unique characters: ${set}\nBits per character: ${Math.log2(set || 1).toFixed(2)}\nTotal bits: ${(Math.log2(set || 1) * text.length).toFixed(1)}` : "";
    }
    if (config.op === "strength") {
      const pool = (/[a-z]/.test(text) ? 26 : 0) + (/[A-Z]/.test(text) ? 26 : 0) + (/\d/.test(text) ? 10 : 0) + (/[^\w]/.test(text) ? 33 : 0);
      const bits = text ? text.length * Math.log2(pool || 1) : 0;
      return text ? `Estimated entropy: ${bits.toFixed(0)} bits\n${bits < 40 ? "Weak" : bits < 60 ? "Fair" : bits < 80 ? "Strong" : "Very strong"}` : "";
    }
    if (config.op === "secret-hex") {
      const b = new Uint8Array(32);
      crypto.getRandomValues(b);
      return Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
    }
    if (config.op === "secret-base64") {
      const b = new Uint8Array(32);
      crypto.getRandomValues(b);
      return b64(b);
    }
    return "";
  }, [text, config.op]);

  useEffect(() => {
    if (config.op !== "aes-encrypt" && config.op !== "aes-decrypt") return;
    let live = true;
    (async () => {
      try {
        setErr("");
        if (config.op === "aes-encrypt") {
          if (!text || !pass) {
            setOut("");
            return;
          }
          const salt = crypto.getRandomValues(new Uint8Array(16));
          const iv = crypto.getRandomValues(new Uint8Array(12));
          const key = await derive(pass, salt);
          const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(text)));
          const packed = new Uint8Array(salt.length + iv.length + ct.length);
          packed.set(salt, 0);
          packed.set(iv, 16);
          packed.set(ct, 28);
          if (live) setOut(b64(packed));
        } else {
          if (!text || !pass) {
            setOut("");
            return;
          }
          const raw = unb64(text.trim());
          const key = await derive(pass, raw.slice(0, 16));
          const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: raw.slice(16, 28) }, key, raw.slice(28));
          if (live) setOut(new TextDecoder().decode(pt));
        }
      } catch {
        if (live) setErr("Wrong password or corrupted input.");
      }
    })();
    return () => {
      live = false;
    };
  }, [text, pass, config.op]);

  const totp = useMemo(() => {
    if (config.op !== "totp" || !text.trim()) return "";
    const secret = b32dec(text.trim());
    return secret.length ? `secret length: ${secret.length} bytes` : "";
  }, [text, config.op]);

  const [code, setCode] = useState("");
  useEffect(() => {
    if (config.op !== "totp" || !text.trim()) return;
    let live = true;
    (async () => {
      try {
        const secret = b32dec(text.trim());
        if (!secret.length) return;
        const counter = Math.floor(Date.now() / 30000);
        const buf = new Uint8Array(8);
        let c = counter;
        for (let i = 7; i >= 0; i--) {
          buf[i] = c & 0xff;
          c = Math.floor(c / 256);
        }
        const key = await crypto.subtle.importKey("raw", secret as unknown as BufferSource, { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
        const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, buf));
        const off = sig[sig.length - 1] & 15;
        const n = ((sig[off] & 127) << 24) | (sig[off + 1] << 16) | (sig[off + 2] << 8) | sig[off + 3];
        if (live) setCode(String(n % 1000000).padStart(6, "0"));
      } catch {
        if (live) setCode("");
      }
    })();
    return () => {
      live = false;
    };
  }, [text, config.op]);

  const secretMode = config.op === "secret-hex" || config.op === "secret-base64";

  return (
    <div className="stack">
      {(config.op === "aes-encrypt" || config.op === "aes-decrypt") && (
        <Field label="Password"><input type="password" value={pass} onChange={(e) => setPass(e.target.value)} /></Field>
      )}
      {!secretMode && (
        <Field label={config.op === "totp" ? "Base32 secret" : config.op === "aes-decrypt" ? "Encrypted Base64" : "Text"}>
          <textarea className="mono" rows={7} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
        </Field>
      )}
      {err && <ErrorNote>{err}</ErrorNote>}
      {config.op === "totp" && code && <Output value={code} rows={2} mono label="Current code (30s)" />}
      {totp && <p className="muted">{totp}</p>}
      {secretMode && (
        <div className="row">
          <Btn onClick={() => setText("")}>Regenerate</Btn>
          <CopyBtn text={staticOut} />
        </div>
      )}
      {!secretMode && config.op !== "totp" && (
        <>
          <div className="row"><CopyBtn text={staticOut || out} /></div>
          <Output value={staticOut || out} rows={9} mono label="Result" />
        </>
      )}
      {secretMode && <Output value={staticOut} rows={2} mono label="Secret" />}
    </div>
  );
}
