"use client";

import { useEffect, useState } from "react";
import { Btn, Drop, ErrorNote, Field, Num, Sel, bytes, download } from "../ui";

export type ImageOpId =
  | "resize" | "scale" | "crop" | "pad" | "rotate" | "flip-h" | "flip-v"
  | "round" | "blur" | "grayscale" | "sepia" | "invert" | "brightness"
  | "contrast" | "saturate" | "hue" | "pixelate" | "threshold" | "posterize" | "compress";

export type ImageOpConfig = { op: ImageOpId; format?: "png" | "jpeg" | "webp" };

const MIME = { png: "image/png", jpeg: "image/jpeg", webp: "image/webp" } as const;

const FILTERS: Partial<Record<ImageOpId, (a: number) => string>> = {
  blur: (a) => `blur(${a / 10}px)`,
  grayscale: (a) => `grayscale(${a}%)`,
  sepia: (a) => `sepia(${a}%)`,
  invert: (a) => `invert(${a}%)`,
  brightness: (a) => `brightness(${a}%)`,
  contrast: (a) => `contrast(${a}%)`,
  saturate: (a) => `saturate(${a}%)`,
  hue: (a) => `hue-rotate(${a}deg)`,
};

export function ImageOp({ config }: { config: ImageOpConfig }) {
  const [file, setFile] = useState<File | null>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [w, setW] = useState("");
  const [h, setH] = useState("");
  const [amount, setAmount] = useState("50");
  const [fmt, setFmt] = useState<"png" | "jpeg" | "webp">(config.format ?? "png");
  const [out, setOut] = useState<{ blob: Blob; url: string } | null>(null);
  const [err, setErr] = useState("");

  const load = (files: File[]) => {
    const f = files[0];
    if (!f || !f.type.startsWith("image/")) {
      setErr("Choose an image file.");
      return;
    }
    const url = URL.createObjectURL(f);
    const im = new Image();
    im.onload = () => {
      URL.revokeObjectURL(url);
      setFile(f);
      setImg(im);
      setErr("");
      setW(String(im.naturalWidth));
      setH(String(im.naturalHeight));
      setOut(null);
    };
    im.onerror = () => {
      URL.revokeObjectURL(url);
      setErr("That image could not be opened.");
    };
    im.src = url;
  };

  useEffect(() => {
    if (!img) return;
    const id = setTimeout(() => {
      const a = Math.max(0, Math.min(100, Math.floor(Number(amount)) || 0));
      const tw = Math.max(1, Math.min(8000, Math.floor(Number(w)) || img.naturalWidth));
      const th = Math.max(1, Math.min(8000, Math.floor(Number(h)) || img.naturalHeight));
      const op = config.op;

      let cw = tw;
      let ch = th;
      let sx = 0;
      let sy = 0;
      let sw = img.naturalWidth;
      let sh = img.naturalHeight;
      let angle = 0;

      if (op === "crop") {
        sw = Math.min(tw, img.naturalWidth);
        sh = Math.min(th, img.naturalHeight);
        sx = (img.naturalWidth - sw) / 2;
        sy = (img.naturalHeight - sh) / 2;
        cw = sw;
        ch = sh;
      } else if (op === "rotate") {
        angle = (((a / 100) * 180) - 90) * (Math.PI / 180);
        cw = Math.abs(img.naturalWidth * Math.cos(angle)) + Math.abs(img.naturalHeight * Math.sin(angle));
        ch = Math.abs(img.naturalWidth * Math.sin(angle)) + Math.abs(img.naturalHeight * Math.cos(angle));
      } else if (op === "scale") {
        cw = Math.max(1, Math.round((img.naturalWidth * (a + 10)) / 100));
        ch = Math.max(1, Math.round((img.naturalHeight * (a + 10)) / 100));
      } else if (op === "pad") {
        cw = img.naturalWidth;
        ch = Math.round(img.naturalWidth * 0.75);
      }

      const c = document.createElement("canvas");
      c.width = Math.round(cw);
      c.height = Math.round(ch);
      const ctx = c.getContext("2d");
      if (!ctx) return;

      if (fmt === "jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, c.width, c.height);
      }

      const filter = FILTERS[op];
      if (filter) ctx.filter = filter(a);

      if (op === "flip-h") {
        ctx.translate(c.width, 0);
        ctx.scale(-1, 1);
      } else if (op === "flip-v") {
        ctx.translate(0, c.height);
        ctx.scale(1, -1);
      } else if (op === "rotate") {
        ctx.translate(c.width / 2, c.height / 2);
        ctx.rotate(angle);
        ctx.translate(-img.naturalWidth / 2, -img.naturalHeight / 2);
      } else if (op === "pad") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, c.width, c.height);
        const dw = Math.min(c.width, img.naturalWidth);
        const dh = Math.min(c.height, img.naturalHeight);
        ctx.drawImage(img, (c.width - dw) / 2, (c.height - dh) / 2, dw, dh);
      }

      if (op === "round") {
        const r = Math.round((Math.min(c.width, c.height) / 2) * (a / 100));
        ctx.beginPath();
        ctx.moveTo(r, 0);
        ctx.arcTo(c.width, 0, c.width, c.height, r);
        ctx.arcTo(c.width, c.height, 0, c.height, r);
        ctx.arcTo(0, c.height, 0, 0, r);
        ctx.arcTo(0, 0, c.width, 0, r);
        ctx.closePath();
        ctx.clip();
      }

      if (op === "rotate") ctx.drawImage(img, 0, 0);
      else if (op !== "pad") ctx.drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);

      ctx.filter = "none";

      if (op === "pixelate" || op === "threshold" || op === "posterize") {
        const size = Math.max(1, Math.round(1 + (a / 100) * 40));
        const tmp = document.createElement("canvas");
        tmp.width = Math.max(1, Math.round(c.width / size));
        tmp.height = Math.max(1, Math.round(c.height / size));
        const tctx = tmp.getContext("2d");
        if (!tctx) return;
        tctx.drawImage(c, 0, 0, tmp.width, tmp.height);
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, c.width, c.height);
        ctx.drawImage(tmp, 0, 0, c.width, c.height);

        if (op === "threshold" || op === "posterize") {
          const data = ctx.getImageData(0, 0, c.width, c.height);
          const px = data.data;
          const levels = Math.max(2, Math.round(2 + (a / 100) * 6));
          for (let i = 0; i < px.length; i += 4) {
            for (let k = 0; k < 3; k++) {
              const v = px[i + k];
              px[i + k] = op === "threshold" ? (v > 127 ? 255 : 0) : Math.round((v * (levels - 1)) / 255) * (255 / (levels - 1));
            }
          }
          ctx.putImageData(data, 0, 0);
        }
      }

      c.toBlob((b) => {
        if (!b) {
          setErr("Your browser could not encode this format.");
          return;
        }
        setErr("");
        setOut((prev) => {
          if (prev) URL.revokeObjectURL(prev.url);
          return { blob: b, url: URL.createObjectURL(b) };
        });
      }, MIME[fmt], 0.9);
    }, 160);
    return () => clearTimeout(id);
  }, [img, w, h, amount, fmt, config.op]);

  if (!file || !img) {
    return (
      <div className="stack">
        <Drop accept="image/*" onFiles={load}>
          <strong>Drop an image here, or click to choose one</strong>
          <span className="muted">It stays on this device.</span>
        </Drop>
        {err && <ErrorNote>{err}</ErrorNote>}
      </div>
    );
  }

  const needsSize = config.op === "resize" || config.op === "crop";
  const needsAmount = !needsSize && config.op !== "flip-h" && config.op !== "flip-v" && config.op !== "compress";
  const ext = fmt === "jpeg" ? "jpg" : fmt;

  return (
    <div className="stack">
      <div className="row">
        {needsSize && <Num label="Width" value={w} onChange={setW} min={1} step={1} />}
        {needsSize && <Num label="Height" value={h} onChange={setH} min={1} step={1} />}
        {needsAmount && <Num label="Amount" value={amount} onChange={setAmount} min={0} step={1} />}
        <Sel label="Format" value={fmt} onChange={(v) => setFmt(v as "png" | "jpeg" | "webp")} options={[["png", "PNG"], ["jpeg", "JPG"], ["webp", "WebP"]]} />
      </div>
      {err && <ErrorNote>{err}</ErrorNote>}
      <div className="preview">{out ? <img src={out.url} alt="Result preview" /> : <span className="muted">Rendering...</span>}</div>
      <div className="row">
        <Btn disabled={!out} onClick={() => out && download(out.blob, `image-${config.op}.${ext}`)}>Download</Btn>
        <Btn ghost onClick={() => { setFile(null); setImg(null); setOut(null); }}>Choose another image</Btn>
        {out && <span className="muted">{bytes(out.blob.size)}</span>}
      </div>
    </div>
  );
}
