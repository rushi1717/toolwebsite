"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Btn, Check, CopyBtn, ErrorNote, Field, Sel, download } from "./ui";

const SETS = {
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digits: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.?/",
};
type SetKey = keyof typeof SETS;

/** Unbiased random integer in [0, max) from the browser's cryptographic generator. */
function rnd(max: number) {
  const limit = Math.floor(0x100000000 / max) * max;
  const a = new Uint32Array(1);
  do crypto.getRandomValues(a); while (a[0] >= limit);
  return a[0] % max;
}

function build(len: number, on: Record<SetKey, boolean>, noAmbiguous: boolean) {
  const sets = (Object.keys(SETS) as SetKey[]).filter((k) => on[k]).map((k) => (noAmbiguous ? SETS[k].replace(/[Il1O0o]/g, "") : SETS[k]));
  if (!sets.length) return { pwd: "", pool: 0 };
  const all = sets.join("");
  const out = sets.map((s) => s[rnd(s.length)]);
  while (out.length < len) out.push(all[rnd(all.length)]);
  for (let i = out.length - 1; i > 0; i--) {
    const j = rnd(i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return { pwd: out.slice(0, len).join(""), pool: all.length };
}

export function PasswordGenerator() {
  const [len, setLen] = useState(16);
  const [on, setOn] = useState<Record<SetKey, boolean>>({ lower: true, upper: true, digits: true, symbols: true });
  const [amb, setAmb] = useState(false);
  const [nonce, setNonce] = useState(0);
  const [r, setR] = useState({ pwd: "", pool: 0 });
  useEffect(() => setR(build(len, on, amb)), [len, on, amb, nonce]);
  const bits = r.pool ? len * Math.log2(r.pool) : 0;
  const strength = bits < 40 ? "Weak" : bits < 60 ? "Fair" : bits < 80 ? "Strong" : "Very strong";
  const label: Record<SetKey, string> = { lower: "Lower case (a-z)", upper: "Upper case (A-Z)", digits: "Numbers (0-9)", symbols: "Symbols (!@#$)" };
  return (
    <div className="stack">
      <div className="pwd">
        <code>{r.pwd || "Choose at least one character type"}</code>
        <CopyBtn text={r.pwd} />
        <Btn ghost small onClick={() => setNonce((n) => n + 1)}>New</Btn>
      </div>
      {r.pwd && <p className="field-hint">{strength}. About {Math.round(bits)} bits of randomness. Generated on your device and never sent anywhere.</p>}
      <Field label={`Length: ${len}`}>
        <input type="range" min={8} max={64} value={len} onChange={(e) => setLen(Number(e.target.value))} />
      </Field>
      <div className="row">
        {(Object.keys(SETS) as SetKey[]).map((k) => (
          <Check key={k} label={label[k]} checked={on[k]} onChange={(v) => setOn({ ...on, [k]: v })} />
        ))}
        <Check label="Avoid look-alike characters (I l 1 O 0)" checked={amb} onChange={setAmb} />
      </div>
    </div>
  );
}

const QR_OPTS = { margin: 2, color: { dark: "#1c2333", light: "#fafaf7" } };

export function QrCodeGenerator() {
  const [text, setText] = useState("https://example.com");
  const [size, setSize] = useState("320");
  const [ec, setEc] = useState("M");
  const [img, setImg] = useState("");
  const [err, setErr] = useState("");
  useEffect(() => {
    let live = true;
    if (!text) { setImg(""); setErr(""); return; }
    QRCode.toDataURL(text, { ...QR_OPTS, width: Number(size), errorCorrectionLevel: ec as "L" | "M" | "Q" | "H" })
      .then((u) => { if (live) { setImg(u); setErr(""); } })
      .catch(() => { if (live) { setImg(""); setErr("This text is too long to fit in a QR code. Shorten it and try again."); } });
    return () => { live = false; };
  }, [text, size, ec]);
  const svg = async () => {
    const s = await QRCode.toString(text, { ...QR_OPTS, type: "svg", errorCorrectionLevel: ec as "L" | "M" | "Q" | "H" });
    download(new Blob([s], { type: "image/svg+xml" }), "qr-code.svg");
  };
  return (
    <div className="cols">
      <div className="stack">
        <Field label="Text or link">
          <textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder="https://example.com" />
        </Field>
        <div className="cols">
          <Sel label="Size (px)" value={size} onChange={setSize} options={[["256", "256"], ["320", "320"], ["512", "512"], ["1024", "1024"]]} />
          <Sel label="Error correction" value={ec} onChange={setEc} options={[["L", "Low"], ["M", "Medium"], ["Q", "Quartile"], ["H", "High"]]} />
        </div>
        {err && <ErrorNote>{err}</ErrorNote>}
      </div>
      <div className="stack qr-side">
        {img ? <img src={img} alt="QR code preview" className="qr" width={256} height={256} /> : <div className="qr empty">Your QR code appears here</div>}
        <div className="row">
          <Btn disabled={!img} onClick={() => { const a = document.createElement("a"); a.href = img; a.download = "qr-code.png"; a.click(); }}>Download PNG</Btn>
          <Btn ghost disabled={!img} onClick={svg}>Download SVG</Btn>
        </div>
      </div>
    </div>
  );
}
