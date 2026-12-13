"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { Drop, ErrorNote, bytes, download } from "../ui";

/* ---------- types ---------- */
type Rect = { x: number; y: number; w: number; h: number };
type Handle = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";
type Preset = "free" | "1:1" | "4:3" | "16:9" | "3:2" | "circle";
type Fmt = "original" | "png" | "jpeg" | "webp";
type View = { url: string; w: number; h: number; source: CanvasImageSource; isOrig: boolean };

const PRESETS: { id: Preset; label: string; sub?: string; ratio: number | null }[] = [
  { id: "free", label: "Free", ratio: null },
  { id: "1:1", label: "1:1", sub: "Square", ratio: 1 },
  { id: "4:3", label: "4:3", ratio: 4 / 3 },
  { id: "16:9", label: "16:9", sub: "Cinematic", ratio: 16 / 9 },
  { id: "3:2", label: "3:2", ratio: 3 / 2 },
  { id: "circle", label: "Circle", ratio: 1 },
];
const MIME: Record<Exclude<Fmt, "original">, string> = { png: "image/png", jpeg: "image/jpeg", webp: "image/webp" };
const EXT: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };
const HANDLES: Handle[] = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), Math.max(lo, hi));

/** Largest rectangle with ratio r that fits inside `c`, centred on it. */
function fitRatio(c: Rect, r: number, W: number, H: number): Rect {
  let w = Math.min(c.w, c.h * r);
  let h = w / r;
  const cx = c.x + c.w / 2;
  const cy = c.y + c.h / 2;
  w = Math.min(w, W);
  h = w / r;
  if (h > H) {
    h = H;
    w = h * r;
  }
  return { x: clamp(cx - w / 2, 0, W - w), y: clamp(cy - h / 2, 0, H - h), w, h };
}

/** Move one handle by (dx, dy) image pixels, optionally keeping ratio r (w / h). */
function resizeRect(start: Rect, hd: Handle, dx: number, dy: number, r: number | null, W: number, H: number, min: number): Rect {
  const L = hd.includes("w");
  const R = hd.includes("e");
  const T = hd.includes("n");
  const B = hd.includes("s");
  const x1 = start.x;
  const x2 = start.x + start.w;
  const y1 = start.y;
  const y2 = start.y + start.h;

  if (r == null) {
    let nx1 = x1;
    let nx2 = x2;
    let ny1 = y1;
    let ny2 = y2;
    if (L) nx1 = clamp(x1 + dx, 0, x2 - min);
    if (R) nx2 = clamp(x2 + dx, x1 + min, W);
    if (T) ny1 = clamp(y1 + dy, 0, y2 - min);
    if (B) ny2 = clamp(y2 + dy, y1 + min, H);
    return { x: nx1, y: ny1, w: nx2 - nx1, h: ny2 - ny1 };
  }

  const minW = Math.max(min, min * r);
  if ((L || R) && (T || B)) {
    const ax = L ? x2 : x1;
    const ay = T ? y2 : y1;
    const maxW = Math.min(L ? ax : W - ax, (T ? ay : H - ay) * r);
    const dw = start.w + (L ? -dx : dx);
    const dh = start.h + (T ? -dy : dy);
    const w = clamp(Math.max(dw, dh * r), Math.min(minW, maxW), maxW);
    const h = w / r;
    return { x: L ? ax - w : ax, y: T ? ay - h : ay, w, h };
  }
  if (L || R) {
    const cy = y1 + start.h / 2;
    const maxH = 2 * Math.min(cy, H - cy);
    const maxW = Math.min(L ? x2 : W - x1, maxH * r);
    const w = clamp(start.w + (L ? -dx : dx), Math.min(minW, maxW), maxW);
    const h = w / r;
    return { x: L ? x2 - w : x1, y: cy - h / 2, w, h };
  }
  const cx = x1 + start.w / 2;
  const maxW = 2 * Math.min(cx, W - cx);
  const maxH = Math.min(T ? y2 : H - y1, maxW / r);
  const h = clamp(start.h + (T ? -dy : dy), Math.min(minW / r, maxH), maxH);
  const w = h * r;
  return { x: cx - w / 2, y: T ? y2 - h : y1, w, h };
}

/* ---------- small pieces ---------- */
const Svg = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);
const IconCrop = () => <Svg><path d="M6 2v14a2 2 0 0 0 2 2h14M18 22V8a2 2 0 0 0-2-2H2" /></Svg>;
const IconFree = () => <Svg><path d="M4 9V5a1 1 0 0 1 1-1h4M15 4h4a1 1 0 0 1 1 1v4M20 15v4a1 1 0 0 1-1 1h-4M9 20H5a1 1 0 0 1-1-1v-4" /></Svg>;
const IconCircle = () => <Svg><circle cx="12" cy="12" r="8.5" /></Svg>;
const IconLink = () => <Svg><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></Svg>;
const IconRotL = () => <Svg><path d="M3 4v5h5" /><path d="M3.5 9A9 9 0 1 1 5 17" /></Svg>;
const IconRotR = () => <Svg><path d="M21 4v5h-5" /><path d="M20.5 9A9 9 0 1 0 19 17" /></Svg>;
const IconFlipH = () => <Svg><path d="M12 3v18M8 7 3 12l5 5V7ZM16 7l5 5-5 5V7Z" /></Svg>;
const IconFlipV = () => <Svg><path d="M3 12h18M7 8l5-5 5 5H7ZM7 16l5 5 5-5H7Z" /></Svg>;
const IconDown = () => <Svg><path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14" /></Svg>;

/** Number field that lets you clear and retype; commits valid values as you type. */
function DimInput({ label, value, max, onCommit }: { label: string; value: number; max: number; onCommit: (n: number) => void }) {
  const [text, setText] = useState(String(value));
  const focused = useRef(false);
  useEffect(() => {
    if (!focused.current) setText(String(value));
  }, [value]);
  return (
    <label className="cr-dim">
      <span className="cr-dim-label">{label}</span>
      <span className="cr-dim-box">
        <input
          type="text"
          inputMode="numeric"
          value={text}
          aria-label={`${label} in pixels`}
          onFocus={() => (focused.current = true)}
          onBlur={() => {
            focused.current = false;
            setText(String(value));
          }}
          onChange={(e) => {
            const t = e.target.value.replace(/[^\d]/g, "");
            setText(t);
            const n = parseInt(t, 10);
            if (n >= 1) onCommit(Math.min(n, max));
          }}
        />
        <span className="cr-unit">px</span>
      </span>
    </label>
  );
}

/* ---------- main component ---------- */
export function ImageCropper() {
  const [file, setFile] = useState<File | null>(null);
  const [view, setView] = useState<View | null>(null);
  const [crop, setCrop] = useState<Rect>({ x: 0, y: 0, w: 1, h: 1 });
  const [preset, setPreset] = useState<Preset>("free");
  const [lockRatio, setLockRatio] = useState<number | null>(null);
  const [fmt, setFmt] = useState<Fmt>("original");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [touched, setTouched] = useState(false);
  const [done, setDone] = useState("");

  const origRef = useRef<View | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const drag = useRef<{ mode: "move" | Handle; px: number; py: number; start: Rect; scale: number } | null>(null);

  const presetRatio = PRESETS.find((p) => p.id === preset)?.ratio ?? null;
  const ratio = presetRatio ?? lockRatio;

  const swapView = useCallback((next: View) => {
    setView((old) => {
      if (old && !old.isOrig) URL.revokeObjectURL(old.url);
      return next;
    });
  }, []);

  useEffect(
    () => () => {
      if (origRef.current) URL.revokeObjectURL(origRef.current.url);
    },
    [],
  );

  const load = (files: File[]) => {
    const f = files[0];
    if (!f || !f.type.startsWith("image/")) {
      setErr("Choose an image file.");
      return;
    }
    const url = URL.createObjectURL(f);
    const im = new Image();
    im.onload = () => {
      if (origRef.current) URL.revokeObjectURL(origRef.current.url);
      const v: View = { url, w: im.naturalWidth, h: im.naturalHeight, source: im, isOrig: true };
      origRef.current = v;
      swapView(v);
      setFile(f);
      setCrop({ x: 0, y: 0, w: v.w, h: v.h });
      setPreset("free");
      setLockRatio(null);
      setTouched(false);
      setDone("");
      setErr("");
    };
    im.onerror = () => {
      URL.revokeObjectURL(url);
      setErr("That image could not be opened.");
    };
    im.src = url;
  };

  const reset = () => {
    const o = origRef.current;
    if (!o) return;
    swapView(o);
    setCrop({ x: 0, y: 0, w: o.w, h: o.h });
    setPreset("free");
    setLockRatio(null);
    setTouched(false);
    setDone("");
  };

  /* ----- aspect ratio / sizes ----- */
  const choosePreset = (p: Preset) => {
    if (!view) return;
    setPreset(p);
    setLockRatio(null);
    setDone("");
    const r = PRESETS.find((x) => x.id === p)?.ratio ?? null;
    if (r) setCrop((c) => fitRatio(c, r, view.w, view.h));
  };

  const toggleLock = () => {
    if (preset !== "free") return;
    setLockRatio((l) => (l ? null : crop.w / crop.h));
  };

  const setSize = (w: number, h: number) => {
    if (!view) return;
    const r = ratio;
    w = clamp(w, 1, view.w);
    h = clamp(h, 1, view.h);
    if (r) {
      if (h > view.h) {
        h = view.h;
        w = h * r;
      }
      if (w > view.w) {
        w = view.w;
        h = w / r;
      }
    }
    setCrop((c) => ({ x: clamp(c.x, 0, view.w - w), y: clamp(c.y, 0, view.h - h), w, h }));
    setDone("");
  };
  const onWidth = (n: number) => setSize(n, ratio ? n / ratio : crop.h);
  const onHeight = (n: number) => setSize(ratio ? n * ratio : crop.w, n);

  /* ----- rotate / flip: re-draw the whole image, then remap the crop box ----- */
  const transform = (kind: "cw" | "ccw" | "fh" | "fv") => {
    if (!view) return;
    const { w: W, h: H, source } = view;
    const swap = kind === "cw" || kind === "ccw";
    const cv = document.createElement("canvas");
    cv.width = swap ? H : W;
    cv.height = swap ? W : H;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    if (kind === "cw") {
      ctx.translate(H, 0);
      ctx.rotate(Math.PI / 2);
    } else if (kind === "ccw") {
      ctx.translate(0, W);
      ctx.rotate(-Math.PI / 2);
    } else if (kind === "fh") {
      ctx.translate(W, 0);
      ctx.scale(-1, 1);
    } else {
      ctx.translate(0, H);
      ctx.scale(1, -1);
    }
    ctx.drawImage(source, 0, 0);
    const c = crop;
    const next: Rect =
      kind === "cw" ? { x: H - c.y - c.h, y: c.x, w: c.h, h: c.w }
      : kind === "ccw" ? { x: c.y, y: W - c.x - c.w, w: c.h, h: c.w }
      : kind === "fh" ? { ...c, x: W - c.x - c.w }
      : { ...c, y: H - c.y - c.h };
    cv.toBlob((blob) => {
      if (!blob) {
        setErr("This image is too large to rotate in your browser.");
        return;
      }
      swapView({ url: URL.createObjectURL(blob), w: cv.width, h: cv.height, source: cv, isOrig: false });
      if (presetRatio) setCrop(fitRatio(next, presetRatio, cv.width, cv.height));
      else {
        setCrop(next);
        if (lockRatio) setLockRatio(next.w / next.h);
      }
      setDone("");
    }, "image/png");
  };

  /* ----- dragging ----- */
  const begin = (e: PointerEvent<HTMLElement>, mode: "move" | Handle) => {
    if (!view || !imgRef.current) return;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = imgRef.current.getBoundingClientRect();
    drag.current = { mode, px: e.clientX, py: e.clientY, start: crop, scale: view.w / rect.width };
    setTouched(true);
  };
  const move = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d || !view) return;
    const dx = (e.clientX - d.px) * d.scale;
    const dy = (e.clientY - d.py) * d.scale;
    if (d.mode === "move") {
      setCrop({ ...d.start, x: clamp(d.start.x + dx, 0, view.w - d.start.w), y: clamp(d.start.y + dy, 0, view.h - d.start.h) });
    } else {
      const min = Math.min(Math.max(2, 22 * d.scale), view.w, view.h);
      setCrop(resizeRect(d.start, d.mode, dx, dy, ratio, view.w, view.h, min));
    }
    setDone("");
  };
  const end = () => {
    drag.current = null;
  };
  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    if (!view) return;
    const step = e.shiftKey ? 10 : 1;
    const d: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const v = d[e.key];
    if (!v) return;
    e.preventDefault();
    setTouched(true);
    setCrop((c) => ({ ...c, x: clamp(c.x + v[0], 0, view.w - c.w), y: clamp(c.y + v[1], 0, view.h - c.h) }));
  };

  /* ----- export ----- */
  const outMime = (): string => {
    let m = fmt === "original" ? (file && EXT[file.type] ? file.type : "image/png") : MIME[fmt];
    if (preset === "circle" && m === "image/jpeg") m = "image/png"; // JPEG cannot hold a transparent corner
    return m;
  };

  const exportImage = () => {
    if (!view || !file) return;
    setBusy(true);
    setErr("");
    const ow = Math.max(1, Math.round(crop.w));
    const oh = Math.max(1, Math.round(crop.h));
    const cv = document.createElement("canvas");
    cv.width = ow;
    cv.height = oh;
    const ctx = cv.getContext("2d");
    if (!ctx) {
      setBusy(false);
      setErr("Your browser could not create a canvas.");
      return;
    }
    const mime = outMime();
    if (mime === "image/jpeg") {
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, ow, oh);
    }
    if (preset === "circle") {
      ctx.beginPath();
      ctx.ellipse(ow / 2, oh / 2, ow / 2, oh / 2, 0, 0, Math.PI * 2);
      ctx.clip();
    }
    ctx.drawImage(view.source, crop.x, crop.y, crop.w, crop.h, 0, 0, ow, oh);
    cv.toBlob(
      (blob) => {
        setBusy(false);
        if (!blob) {
          setErr("Could not create the cropped image.");
          return;
        }
        const base = file.name.replace(/\.[^.]+$/, "") || "image";
        download(blob, `${base}-cropped.${EXT[mime]}`);
        setDone(`${ow} × ${oh} px · ${bytes(blob.size)}`);
      },
      mime,
      0.92,
    );
  };

  /* ----- render ----- */
  const pct = (v: number, total: number) => `${(v / total) * 100}%`;
  const ow = Math.round(crop.w);
  const oh = Math.round(crop.h);
  const locked = preset !== "free" || lockRatio !== null;

  if (!view) {
    return (
      <div className="cropper">
        <Drop accept="image/*" onFiles={load}>
          <p><strong>Choose an image</strong> or drop it here</p>
          <p className="muted">PNG, JPG, WebP, GIF and more. Nothing is uploaded.</p>
        </Drop>
        {err && <ErrorNote>{err}</ErrorNote>}
      </div>
    );
  }

  return (
    <div className="cropper">
      <div className="cr-card">
        <div className="cr-head">
          <h2><IconCrop /> Crop Image</h2>
          <div className="cr-head-right">
            <label className="cr-format">
              Format:
              <select value={fmt} onChange={(e) => setFmt(e.target.value as Fmt)} aria-label="Output format">
                <option value="original">Original</option>
                <option value="png">PNG</option>
                <option value="jpeg">JPG</option>
                <option value="webp">WebP</option>
              </select>
            </label>
          </div>
        </div>

        <div className="cr-body">
          <div className="cr-stage">
            <div className="cr-wrap">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img ref={imgRef} src={view.url} alt="Image to crop" draggable={false} />
              <div
                className={`cr-box${preset === "circle" ? " circle" : ""}`}
                style={{ left: pct(crop.x, view.w), top: pct(crop.y, view.h), width: pct(crop.w, view.w), height: pct(crop.h, view.h) }}
                tabIndex={0}
                role="group"
                aria-label={`Crop area, ${ow} by ${oh} pixels. Use arrow keys to move it.`}
                onPointerDown={(e) => begin(e, "move")}
                onPointerMove={move}
                onPointerUp={end}
                onPointerCancel={end}
                onKeyDown={onKey}
              >
                <span className="cr-size">{ow} × {oh} px</span>
                {!touched && <span className="cr-hint">Drag corner to adjust crop</span>}
                {HANDLES.map((h) => (
                  <span
                    key={h}
                    className={`cr-h cr-h-${h}`}
                    onPointerDown={(e) => begin(e, h)}
                    onPointerMove={move}
                    onPointerUp={end}
                    onPointerCancel={end}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="cr-side">
            <div className="cr-group">
              <h3>Aspect Ratio</h3>
              <div className="cr-presets">
                {PRESETS.map((p) => (
                  <button key={p.id} type="button" aria-pressed={preset === p.id} onClick={() => choosePreset(p.id)}>
                    {p.id === "free" ? <IconFree /> : p.id === "circle" ? <IconCircle /> : <b>{p.label}</b>}
                    <small>{p.id === "free" || p.id === "circle" ? p.label : p.sub ?? ""}</small>
                  </button>
                ))}
              </div>
            </div>

            <div className="cr-group">
              <h3>Dimensions</h3>
              <div className="cr-dims">
                <DimInput label="Width" value={ow} max={view.w} onCommit={onWidth} />
                <DimInput label="Height" value={oh} max={view.h} onCommit={onHeight} />
                <button
                  type="button"
                  className="cr-lock"
                  aria-pressed={locked}
                  disabled={preset !== "free"}
                  onClick={toggleLock}
                  title={preset !== "free" ? "Locked by the aspect ratio preset" : locked ? "Unlock aspect ratio" : "Lock aspect ratio"}
                  aria-label="Lock aspect ratio"
                >
                  <IconLink />
                </button>
              </div>
              <p className="cr-note">Lock Aspect Ratio</p>
            </div>

            <div className="cr-group">
              <h3>Rotation &amp; Flip</h3>
              <div className="cr-tools">
                <button type="button" onClick={() => transform("ccw")} aria-label="Rotate left" title="Rotate left"><IconRotL /></button>
                <button type="button" onClick={() => transform("cw")} aria-label="Rotate right" title="Rotate right"><IconRotR /></button>
                <span className="cr-sep" aria-hidden="true" />
                <button type="button" onClick={() => transform("fh")} aria-label="Flip horizontally" title="Flip horizontally"><IconFlipH /></button>
                <button type="button" onClick={() => transform("fv")} aria-label="Flip vertically" title="Flip vertically"><IconFlipV /></button>
              </div>
            </div>

            <div className="cr-actions">
              <button type="button" className="cr-reset" onClick={reset}>Reset</button>
              <button type="button" className="cr-download" onClick={exportImage} disabled={busy}>
                <IconDown />
                <span>
                  Crop &amp; Download Image
                  <small>{done ? done : "Processed locally • Instant"}</small>
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="cr-foot">
          <span>{file?.name} · {view.w} × {view.h} px</span>
          <Drop accept="image/*" onFiles={load}>
            <span className="cr-change">Choose another image</span>
          </Drop>
        </div>
      </div>
      {err && <ErrorNote>{err}</ErrorNote>}
    </div>
  );
}
