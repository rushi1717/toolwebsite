"use client";

import { useEffect, useState } from "react";
import { Btn, Check, Drop, ErrorNote, Field, Num, Sel, Stat, Stats, bytes, download } from "./ui";

type Mode = "resize" | "compress" | "convert";
type Fmt = "png" | "jpeg" | "webp";
const MIME: Record<Fmt, string> = { png: "image/png", jpeg: "image/jpeg", webp: "image/webp" };
const fmtOf = (type: string): Fmt => (type.includes("png") ? "png" : type.includes("webp") ? "webp" : "jpeg");

interface Out { blob: Blob; url: string; w: number; h: number }

function ImageTool({ mode }: { mode: Mode }) {
  const [file, setFile] = useState<File | null>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [w, setW] = useState("");
  const [h, setH] = useState("");
  const [lock, setLock] = useState(true);
  const [fmt, setFmt] = useState<Fmt>("jpeg");
  const [q, setQ] = useState(mode === "convert" ? 92 : 80);
  const [out, setOut] = useState<Out | null>(null);
  const [err, setErr] = useState("");

  const load = (files: File[]) => {
    const f = files[0];
    if (!f.type.startsWith("image/")) { setErr("Please choose an image file."); return; }
    const url = URL.createObjectURL(f);
    const im = new Image();
    im.onload = () => {
      URL.revokeObjectURL(url);
      const own = fmtOf(f.type);
      setFile(f); setImg(im); setErr("");
      setW(String(im.naturalWidth)); setH(String(im.naturalHeight));
      setFmt(mode === "resize" ? own : mode === "compress" ? (own === "png" ? "webp" : own) : own === "png" ? "jpeg" : "png");
      setOut(null);
    };
    im.onerror = () => { URL.revokeObjectURL(url); setErr("This image could not be opened."); };
    im.src = url;
  };

  useEffect(() => {
    if (!img) return;
    const tw = Math.round(Number(w)), th = Math.round(Number(h));
    if (!(tw > 0 && th > 0) || tw > 16000 || th > 16000) { setErr("Enter a width and height between 1 and 16000 px."); return; }
    setErr("");
    const id = setTimeout(() => {
      const c = document.createElement("canvas");
      c.width = tw; c.height = th;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      if (fmt === "jpeg") { ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, tw, th); }
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, tw, th);
      c.toBlob((b) => {
        if (!b) { setErr("Your browser could not create this format."); return; }
        setOut((prev) => { if (prev) URL.revokeObjectURL(prev.url); return { blob: b, url: URL.createObjectURL(b), w: tw, h: th }; });
      }, MIME[fmt], q / 100);
    }, 150);
    return () => clearTimeout(id);
  }, [img, w, h, fmt, q]);

  const setWidth = (v: string) => {
    setW(v);
    if (lock && img && Number(v) > 0) setH(String(Math.round((Number(v) * img.naturalHeight) / img.naturalWidth)));
  };
  const setHeight = (v: string) => {
    setH(v);
    if (lock && img && Number(v) > 0) setW(String(Math.round((Number(v) * img.naturalWidth) / img.naturalHeight)));
  };
  const scale = (p: number) => {
    if (!img) return;
    setW(String(Math.max(1, Math.round((img.naturalWidth * p) / 100))));
    setH(String(Math.max(1, Math.round((img.naturalHeight * p) / 100))));
  };

  if (!file || !img) {
    return (
      <div className="stack">
        <Drop accept="image/*" onFiles={load}>
          <strong>Drop an image here, or click to choose one</strong>
          <span className="muted">JPG, PNG, WebP, GIF and BMP work. Your image stays on this device.</span>
        </Drop>
        {err && <ErrorNote>{err}</ErrorNote>}
      </div>
    );
  }

  const actual = out ? fmtOf(out.blob.type) : fmt;
  const ext = actual === "jpeg" ? "jpg" : actual;
  const base = file.name.replace(/\.[^.]+$/, "");
  const fmtOptions: [string, string][] = mode === "compress" ? [["jpeg", "JPG"], ["webp", "WebP"]] : [["png", "PNG"], ["jpeg", "JPG"], ["webp", "WebP"]];
  const saved = out ? Math.round((1 - out.blob.size / file.size) * 100) : 0;

  return (
    <div className="cols">
      <div className="stack">
        {mode === "resize" && (
          <>
            <div className="cols">
              <Num label="Width (px)" value={w} onChange={setWidth} min={1} step={1} />
              <Num label="Height (px)" value={h} onChange={setHeight} min={1} step={1} />
            </div>
            <Check label="Keep the proportions" checked={lock} onChange={setLock} />
            <div className="row">
              {[25, 50, 75, 100].map((p) => <Btn key={p} ghost small onClick={() => scale(p)}>{p}%</Btn>)}
            </div>
          </>
        )}
        <Sel label={mode === "convert" ? "Convert to" : "Format"} value={fmt} onChange={(v) => setFmt(v as Fmt)} options={fmtOptions} />
        {fmt !== "png" && (
          <Field label={`Quality: ${q}`}>
            <input type="range" min={10} max={100} value={q} onChange={(e) => setQ(Number(e.target.value))} />
          </Field>
        )}
        {err && <ErrorNote>{err}</ErrorNote>}
        {out && actual !== fmt && <ErrorNote>This browser cannot save {fmt.toUpperCase()}, so the result is {actual.toUpperCase()}.</ErrorNote>}
        <Stats>
          <Stat label={`Original (${img.naturalWidth} x ${img.naturalHeight})`} value={bytes(file.size)} />
          {out && <Stat label={`New (${out.w} x ${out.h})`} value={bytes(out.blob.size)} />}
          {out && mode === "compress" && <Stat label="Size change" value={saved >= 0 ? `${saved}% smaller` : `${-saved}% larger`} />}
        </Stats>
        <div className="row">
          <Btn disabled={!out} onClick={() => out && download(out.blob, `${base}-${mode === "resize" ? "resized" : mode === "compress" ? "compressed" : "converted"}.${ext}`)}>Download</Btn>
          <Btn ghost onClick={() => { setFile(null); setImg(null); setOut(null); }}>Choose another image</Btn>
        </div>
      </div>
      <div className="preview">
        {out ? <img src={out.url} alt="Preview of the result" /> : <span className="muted">Preparing preview...</span>}
      </div>
    </div>
  );
}

export const ImageResizer = () => <ImageTool mode="resize" />;
export const ImageCompressor = () => <ImageTool mode="compress" />;
export const ImageConverter = () => <ImageTool mode="convert" />;
