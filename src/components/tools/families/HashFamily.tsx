"use client";

import { useEffect, useState } from "react";
import { CopyBtn, Drop, Field, Output, Sel, bytes } from "../ui";

export type HashOpId = "sha1" | "sha256" | "sha384" | "sha512" | "hmac" | "crc32" | "file";
export type HashFamilyConfig = { op: HashOpId; algo?: "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512" };

const hex = (buf: ArrayBuffer) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[i] = c >>> 0;
  }
  return t;
})();
const crc32 = (data: Uint8Array) => {
  let c = 0xffffffff;
  for (const b of data) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return ((c ^ 0xffffffff) >>> 0).toString(16).padStart(8, "0");
};

export function HashFamily({ config }: { config: HashFamilyConfig }) {
  const [text, setText] = useState("");
  const [key, setKey] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [out, setOut] = useState("");

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        if (config.op === "file") {
          if (!file) {
            setOut("");
            return;
          }
          const buf = await file.arrayBuffer();
          const algo = config.algo ?? "SHA-256";
          const digest = await crypto.subtle.digest(algo, buf);
          if (live) setOut(`${algo}: ${hex(digest)}\nSize: ${bytes(file.size)}`);
          return;
        }
        const data = new TextEncoder().encode(text);
        if (config.op === "crc32") {
          if (live) setOut(text ? crc32(data) : "");
          return;
        }
        if (config.op === "hmac") {
          if (!text || !key) {
            setOut("");
            return;
          }
          const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
          const sig = await crypto.subtle.sign("HMAC", k, data);
          if (live) setOut(hex(sig));
          return;
        }
        const digest = await crypto.subtle.digest(config.algo ?? "SHA-256", data);
        if (live) setOut(text ? hex(digest) : "");
      } catch {
        if (live) setOut("Could not compute the hash.");
      }
    })();
    return () => {
      live = false;
    };
  }, [text, key, file, config.op, config.algo]);

  if (config.op === "file") {
    return (
      <div className="stack">
        <Drop accept="*" onFiles={(f) => setFile(f[0] ?? null)}>
          <strong>Drop a file to hash it</strong>
          <span className="muted">{file ? file.name : "Nothing is uploaded."}</span>
        </Drop>
        <Sel label="Algorithm" value={config.algo ?? "SHA-256"} onChange={() => undefined} options={[[config.algo ?? "SHA-256", config.algo ?? "SHA-256"]]} />
        <Output value={out} rows={4} mono label="Digest" />
      </div>
    );
  }

  return (
    <div className="stack">
      {config.op === "hmac" && (
        <Field label="Secret key">
          <input value={key} onChange={(e) => setKey(e.target.value)} spellCheck={false} />
        </Field>
      )}
      <Field label="Text to hash">
        <textarea className="mono" rows={6} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
      </Field>
      <div className="row">
        <CopyBtn text={out} />
      </div>
      <Output value={out} rows={3} mono label="Digest" />
    </div>
  );
}
