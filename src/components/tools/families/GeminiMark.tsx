"use client";

import { useEffect, useState } from "react";
import { Btn, Drop, ErrorNote, Field, Num, Sel, bytes, download } from "../ui";

export type GeminiConfig = { corner?: "br" | "bl" | "tr" | "tl"; size?: number };

export function GeminiMark({ config }: { config: GeminiConfig }) {
  const [file, setFile] = useState<File | null>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [corner, setCorner] = useState<"br" | "bl" | "tr" | "tl">(config.corner ?? "br");
  const [pct, setPct] = useState(String(config.size ?? 7));
  const [mode, setMode] = useState<"crop" | "stretch" | "fill">("crop");
  const [out, setOut] = useState<{ blob: Blob; url: string; w: number; h: number } | null>(null);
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
      setOut(null);
      setErr("");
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
      const scale = Math.min(1, 4000 / Math.max(img.naturalWidth, img.naturalHeight));
      const sw = Math.round(img.naturalWidth * scale);
      const sh = Math.round(img.naturalHeight * scale);
      const box = Math.max(8, Math.round((Math.min(sw, sh) * Math.min(40, Math.max(2, Number(pct) || 7))) / 100));

      const c = document.createElement("canvas");
      const ctx = c.getContext("2d");
      if (!ctx) return;

      const bx = corner === "br" || corner === "tr" ? sw - box : 0;
      const by = corner === "br" || corner === "bl" ? sh - box : 0;

      if (mode === "crop") {
        const cutW = corner === "br" || corner === "tr" ? box : 0;
        const cutH = corner === "br" || corner === "bl" ? box : 0;
        c.width = sw - cutW;
        c.height = sh - cutH;
        ctx.drawImage(img, 0, 0, sw, sh, 0, 0, sw, sh);
      } else {
        c.width = sw;
        c.height = sh;
        ctx.drawImage(img, 0, 0, sw, sh);
        if (mode === "fill") {
          const probe = document.createElement("canvas");
          probe.width = 1;
          probe.height = 1;
          const pctx = probe.getContext("2d");
          if (pctx) {
            const px = Math.max(0, bx - 4);
            const py = Math.max(0, by - 4);
            pctx.drawImage(c, px, py, 1, 1, 0, 0, 1, 1);
            const [r, g, b] = pctx.getImageData(0, 0, 1, 1).data;
            ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
          } else ctx.fillStyle = "#ffffff";
          ctx.fillRect(bx, by, box, box);
        } else {
          const srcX = corner === "br" || corner === "tr" ? Math.max(0, bx - box) : bx + box;
          const srcY = corner === "br" || corner === "bl" ? Math.max(0, by - box) : by + box;
          ctx.drawImage(c, srcX, by, Math.min(box, sw - srcX) || box, box, bx, by, box, box);
          if (corner === "br" || corner === "bl") {
            ctx.drawImage(c, bx, Math.max(0, by - box), box, Math.min(box, by) || box, bx, by, box, box);
          }
        }
      }

      c.toBlob((b) => {
        if (!b) {
          setErr("Could not encode the image.");
          return;
        }
        setOut((prev) => {
          if (prev) URL.revokeObjectURL(prev.url);
          return { blob: b, url: URL.createObjectURL(b), w: c.width, h: c.height };
        });
      }, "image/png");
    }, 150);
    return () => clearTimeout(id);
  }, [img, corner, pct, mode]);

  if (!file || !img) {
    return (
      <div className="stack">
        <Drop accept="image/*" onFiles={load}>
          <strong>Drop a Gemini image here, or click to choose one</strong>
          <span className="muted">The sparkle badge sits in a corner. Nothing is uploaded.</span>
        </Drop>
        {err && <ErrorNote>{err}</ErrorNote>}
      </div>
    );
  }

  return (
    <div className="stack">
      <div className="row">
        <Sel label="Badge corner" value={corner} onChange={(v) => setCorner(v as typeof corner)} options={[["br", "Bottom right"], ["bl", "Bottom left"], ["tr", "Top right"], ["tl", "Top left"]]} />
        <Sel label="Method" value={mode} onChange={(v) => setMode(v as typeof mode)} options={[["crop", "Crop it off"], ["stretch", "Patch from beside"], ["fill", "Fill with nearby colour"]]} />
        <Num label="Badge size %" value={pct} onChange={setPct} min={2} step={0.5} />
      </div>
      {err && <ErrorNote>{err}</ErrorNote>}
      <div className="preview">{out ? <img src={out.url} alt="Result preview" /> : <span className="muted">Working...</span>}</div>
      <div className="row">
        <Btn disabled={!out} onClick={() => out && download(out.blob, "gemini-no-badge.png")}>Download PNG</Btn>
        <Btn ghost onClick={() => { setFile(null); setImg(null); setOut(null); }}>Another image</Btn>
        {out && <span className="muted">{out.w} x {out.h} - {bytes(out.blob.size)}</span>}
      </div>
    </div>
  );
}
