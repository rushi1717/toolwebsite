"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, InputHTMLAttributes } from "react";
import "@/styles/image-tool.css";

type Item = {
  id: string;
  name: string;
  url: string;
  img: HTMLImageElement;
  w: number;
  h: number;
  bytes: number;
  type: string;
};

export type ResizeMode = "dims" | "pct" | "ratio";
export type PadRatio = "none" | "4:3" | "16:9" | "1:1";
type Size = { w: number; h: number };

const PCTS = [25, 50, 75, 150, 200];
const RATIOS: PadRatio[] = ["none", "4:3", "16:9", "1:1"];
const SWATCHES = ["#ffffff", "#0f172a", "#94a3b8", "clear"];
const MAX_SIDE = 16384;
const MAX_AREA = 64_000_000;

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

const kb = (n: number) =>
  n < 1024 * 1024
    ? `${Math.max(1, Math.round(n / 1024))} KB`
    : `${(n / 1048576).toFixed(1)} MB`;

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function limit({ w, h }: Size): Size {
  const k = Math.min(1, MAX_SIDE / w, MAX_SIDE / h, Math.sqrt(MAX_AREA / (w * h)));
  return k < 1
    ? { w: Math.max(1, Math.floor(w * k)), h: Math.max(1, Math.floor(h * k)) }
    : { w, h };
}

function fit(w: number, h: number, ratio: PadRatio): Size {
  if (ratio === "none") return { w, h };
  const [rw, rh] = ratio.split(":").map(Number);
  const target = rw / rh;
  return w / h > target
    ? { w, h: Math.round(w / target) }
    : { w: Math.round(h * target), h };
}

function getOutputSize(
  item: Item,
  mode: ResizeMode,
  pct: number,
  w: number,
  h: number,
  linked: boolean,
  ratio: PadRatio,
): Size {
  let size: Size;

  if (mode === "pct") {
    const s = pct / 100;
    size = {
      w: Math.max(1, Math.round(item.w * s)),
      h: Math.max(1, Math.round(item.h * s)),
    };
  } else if (mode === "ratio") {
    size = fit(item.w, item.h, ratio);
  } else if (linked) {
    size = {
      w: Math.max(1, w),
      h: Math.max(1, Math.round((w * item.h) / item.w)),
    };
  } else {
    size = { w: Math.max(1, w), h: Math.max(1, h) };
  }

  return limit(size);
}

function layout(iw: number, ih: number, W: number, H: number) {
  const s = Math.min(W / iw, H / ih);
  let dw = Math.max(1, Math.round(iw * s));
  let dh = Math.max(1, Math.round(ih * s));
  if (W - dw <= 1) dw = W;
  if (H - dh <= 1) dh = H;
  return { dw, dh, dx: Math.round((W - dw) / 2), dy: Math.round((H - dh) / 2) };
}

function paint(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  W: number,
  H: number,
  pad: string,
) {
  ctx.clearRect(0, 0, W, H);
  if (pad !== "clear") {
    ctx.fillStyle = pad;
    ctx.fillRect(0, 0, W, H);
  }
  const { dw, dh, dx, dy } = layout(img.naturalWidth, img.naturalHeight, W, H);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, dx, dy, dw, dh);
}

const EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

function pickType(item: Item, size: Size, pad: string) {
  const { dw, dh } = layout(item.w, item.h, size.w, size.h);
  const hasPad = dw < size.w || dh < size.h;
  if (hasPad && pad === "clear") return "image/png";
  return EXT[item.type] ? item.type : "image/png";
}

function NumInput({
  value,
  min,
  max,
  onChange,
  ...rest
}: {
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  const [text, setText] = useState(String(value));
  const focused = useRef(false);

  useEffect(() => {
    if (!focused.current) setText(String(value));
  }, [value]);

  return (
    <input
      {...rest}
      type="number"
      min={min}
      max={max}
      value={text}
      onFocus={() => (focused.current = true)}
      onBlur={() => {
        focused.current = false;
        setText(String(value));
      }}
      onChange={(e) => {
        setText(e.target.value);
        const n = Number(e.target.value);
        if (e.target.value !== "" && Number.isFinite(n)) {
          onChange(clamp(Math.round(n), min, max));
        }
      }}
    />
  );
}

export function ImageResizer({
  defaultMode = "pct",
  defaultPct = 50,
  defaultRatio = "4:3",
}: {
  defaultMode?: ResizeMode;
  defaultPct?: number;
  defaultRatio?: PadRatio;
}) {
  const [items, setItems] = useState<Item[]>([]);
  const [active, setActive] = useState(0);
  const [mode, setMode] = useState<ResizeMode>(defaultMode);
  const [pct, setPct] = useState(defaultPct);
  const [w, setW] = useState(1200);
  const [h, setH] = useState(800);
  const [linked, setLinked] = useState(true);
  const [ratio, setRatio] = useState<PadRatio>(defaultRatio);
  const [pad, setPad] = useState(defaultRatio === "4:3" && defaultMode === "ratio" ? "#ffffff" : "clear");
  const [quality, setQuality] = useState(85);
  const [showGrid, setShowGrid] = useState(false);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const [estimate, setEstimate] = useState<number | null>(null);

  const input = useRef<HTMLInputElement>(null);
  const previewCanvas = useRef<HTMLCanvasElement>(null);
  const itemsRef = useRef<Item[]>([]);
  itemsRef.current = items;

  useEffect(
    () => () => {
      for (const item of itemsRef.current) URL.revokeObjectURL(item.url);
    },
    [],
  );

  const current: Item | undefined = items[active];

  const add = (files: FileList | null) => {
    if (!files) return;

    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) continue;

      const url = URL.createObjectURL(file);
      const img = new window.Image();

      img.onload = () => {
        setItems((prev) => [
          ...prev,
          {
            id: `${file.name}:${url}`,
            name: file.name,
            url,
            img,
            w: img.naturalWidth,
            h: img.naturalHeight,
            bytes: file.size,
            type: file.type,
          },
        ]);
      };
      img.onerror = () => URL.revokeObjectURL(url);
      img.src = url;
    }
  };

  const remove = (id: string) => {
    const index = items.findIndex((i) => i.id === id);
    if (index < 0) return;
    URL.revokeObjectURL(items[index].url);
    setItems((prev) => prev.filter((i) => i.id !== id));
    setActive((a) =>
      Math.max(0, Math.min(index < a ? a - 1 : a, items.length - 2)),
    );
  };

  useEffect(() => {
    if (!current) return;
    setW(current.w);
    setH(current.h);
  }, [current]);

  const target = useMemo<Size>(
    () =>
      current
        ? getOutputSize(current, mode, pct, w, h, linked, ratio)
        : { w: 0, h: 0 },
    [current, mode, pct, w, h, linked, ratio],
  );

  const outType = useMemo(
    () => (current ? pickType(current, target, pad) : "image/png"),
    [current, target, pad],
  );
  const lossy = outType !== "image/png";

  useEffect(() => {
    const canvas = previewCanvas.current;
    if (!current || !canvas || !target.w || !target.h) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const k = Math.min(1, 1200 / target.w, 800 / target.h);
    const cw = Math.max(1, Math.round(target.w * k));
    const ch = Math.max(1, Math.round(target.h * k));
    canvas.width = cw;
    canvas.height = ch;
    paint(ctx, current.img, cw, ch, pad);
  }, [current, target, pad]);

  useEffect(() => {
    if (!current || !target.w || !target.h) return;
    setEstimate(null);
    let dead = false;

    const t = window.setTimeout(() => {
      const c = document.createElement("canvas");
      c.width = target.w;
      c.height = target.h;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      paint(ctx, current.img, target.w, target.h, pad);
      c.toBlob(
        (b) => {
          if (!dead && b) setEstimate(b.size);
        },
        outType,
        quality / 100,
      );
    }, 300);

    return () => {
      dead = true;
      window.clearTimeout(t);
    };
  }, [current, target, pad, quality, outType]);

  const setPercent = (v: number) => setPct(clamp(v, 5, 200));

  const setWidth = (value: number) => {
    setW(value);
    if (linked && current) {
      setH(Math.max(1, Math.round((value * current.h) / current.w)));
    }
  };

  const setHeight = (value: number) => {
    setH(value);
    if (linked && current) {
      setW(Math.max(1, Math.round((value * current.w) / current.h)));
    }
  };

  const toggleLink = () => {
    const next = !linked;
    setLinked(next);
    if (next && current) setH(Math.max(1, Math.round((w * current.h) / current.w)));
  };

  const switchMode = (next: ResizeMode) => {
    if (next === "dims" && current) {
      setW(target.w);
      setH(target.h);
    }
    setMode(next);
  };

  const reset = () => {
    setMode(defaultMode);
    setPct(defaultPct);
    if (current) {
      setW(current.w);
      setH(current.h);
    }
    setLinked(true);
    setRatio(defaultRatio);
    setPad("clear");
    setQuality(85);
    setShowGrid(false);
  };

  const download = async () => {
    if (!items.length || busy) return;
    setBusy(true);

    try {
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        try {
          const size = getOutputSize(item, mode, pct, w, h, linked, ratio);
          const type = pickType(item, size, pad);

          const canvas = document.createElement("canvas");
          canvas.width = size.w;
          canvas.height = size.h;
          const ctx = canvas.getContext("2d");
          if (!ctx) continue;

          paint(ctx, item.img, size.w, size.h, pad);

          const blob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob(resolve, type, quality / 100),
          );
          if (!blob) continue;

          const outputUrl = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = outputUrl;
          a.download = `${item.name.replace(/\.[^.]+$/, "")}-${size.w}x${size.h}.${EXT[type]}`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          window.setTimeout(() => URL.revokeObjectURL(outputUrl), 2000);
        } catch (itemError) {
          console.error(`Failed to process ${item.name}:`, itemError);
        }

        if (i < items.length - 1) await wait(350);
      }
    } finally {
      setBusy(false);
    }
  };

  const fill = (v: number, min: number, max: number) =>
    ({ "--fill": `${((v - min) / (max - min)) * 100}%` }) as CSSProperties;

  const qualityLabel =
    quality >= 90 ? "Maximum" : quality >= 70 ? "High" : quality >= 50 ? "Balanced" : "Small";

  return (
    <div className="ir">
      <div className="ir-bar">
        <div className="ir-tabs" role="tablist" aria-label="Images">
          {items.map((item, index) => (
            <span className="ir-tabwrap" key={item.id}>
              <button
                type="button"
                role="tab"
                className="ir-tab"
                aria-selected={index === active}
                onClick={() => setActive(index)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3" y="4.5" width="18" height="15" rx="2" />
                  <circle cx="8.5" cy="10" r="1.6" />
                  <path d="M4 17l4.5-4.5L13 17l3-3 4 4" />
                </svg>
                <span>{item.name}</span>
              </button>
              <button
                type="button"
                className="ir-x"
                aria-label={`Remove ${item.name}`}
                onClick={() => remove(item.id)}
              >
                ×
              </button>
            </span>
          ))}

          <button
            type="button"
            className="ir-add"
            onClick={() => input.current?.click()}
          >
            + Add More
          </button>

          <input
            ref={input}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => {
              add(e.currentTarget.files);
              e.currentTarget.value = "";
            }}
          />
        </div>

        <span className="ir-format">
          Format: <b>{current ? EXT[outType].toUpperCase() : "Original"}</b>
        </span>
      </div>

      {!current ? (
        <label
          className="ir-drop"
          data-over={over}
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            add(e.dataTransfer.files);
          }}
        >
          <b>Drop images here</b>
          <span>or click to browse — processing stays on your device</span>
          <input
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => {
              add(e.currentTarget.files);
              e.currentTarget.value = "";
            }}
          />
        </label>
      ) : (
        <>
          <div className="ir-body">
            <div className="ir-stage">
              <canvas
                ref={previewCanvas}
                className="ir-preview"
                aria-label={`Resize preview, ${target.w} by ${target.h} pixels`}
              />

              {showGrid && <div className="ir-grid-overlay" aria-hidden="true" />}

              <span className="ir-badge ir-badge-in">
                Original: {current.w} × {current.h} px • {kb(current.bytes)}
              </span>

              <span className="ir-badge ir-badge-out">
                Output: {target.w} × {target.h} px •{" "}
                {estimate === null ? "calculating…" : kb(estimate)}
              </span>

              <span className="ir-label">
                {mode === "pct"
                  ? `Resize preview: ${pct}% scale (${target.w} × ${target.h} px)`
                  : mode === "ratio"
                    ? `Pad preview: ${ratio} (${target.w} × ${target.h} px)`
                    : `Dimensions preview: ${target.w} × ${target.h} px`}
              </span>
            </div>

            <div className="ir-side">
              <div className="ir-seg" role="group" aria-label="Resize mode">
                <button type="button" aria-pressed={mode === "dims"} onClick={() => switchMode("dims")}>
                  By Dimensions
                </button>
                <button type="button" aria-pressed={mode === "pct"} onClick={() => switchMode("pct")}>
                  By Percentage
                </button>
                <button type="button" aria-pressed={mode === "ratio"} onClick={() => switchMode("ratio")}>
                  Pad to Ratio
                </button>
              </div>

              {mode === "pct" && (
                <div className="ir-group">
                  <div className="ir-rowhead">
                    <label className="ir-labeltext" htmlFor="ir-scale">
                      Scale Percentage
                    </label>
                    <span className="ir-meta-pill">
                      {target.w} × {target.h} px
                    </span>
                  </div>

                  <div className="ir-sliderrow">
                    <input
                      id="ir-scale"
                      className="scale-slider"
                      style={fill(pct, 5, 200)}
                      type="range"
                      min={5}
                      max={200}
                      value={pct}
                      onChange={(e) => setPercent(Number(e.target.value))}
                    />
                    <NumInput
                      className="ir-pctbox"
                      min={5}
                      max={200}
                      value={pct}
                      aria-label="Scale percentage"
                      onChange={setPercent}
                    />
                  </div>

                  <div className="ir-chips">
                    {PCTS.map((v) => (
                      <button
                        key={v}
                        type="button"
                        className="ir-chip"
                        aria-pressed={pct === v}
                        onClick={() => setPct(v)}
                      >
                        {v}%
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {mode === "dims" && (
                <>
                  <div className="ir-dims">
                    <label className="ir-field">
                      <span>Width</span>
                      <span className="ir-input">
                        <NumInput min={1} max={MAX_SIDE} value={w} onChange={setWidth} />
                        <i>px</i>
                      </span>
                    </label>

                    <button
                      type="button"
                      className="ir-link"
                      aria-pressed={linked}
                      aria-label={linked ? "Unlock aspect ratio" : "Lock aspect ratio"}
                      onClick={toggleLink}
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M10 13.5a3.5 3.5 0 005 0l3-3a3.5 3.5 0 00-5-5l-1 1M14 10.5a3.5 3.5 0 00-5 0l-3 3a3.5 3.5 0 005 5l1-1" />
                      </svg>
                    </button>

                    <label className="ir-field">
                      <span>Height</span>
                      <span className="ir-input">
                        <NumInput min={1} max={MAX_SIDE} value={h} onChange={setHeight} />
                        <i>px</i>
                      </span>
                    </label>
                  </div>

                  {items.length > 1 && (
                    <p className="ir-note">
                      {linked
                        ? "Every image is resized to this width, keeping its own proportions."
                        : "Every image is fitted inside this exact size."}
                    </p>
                  )}
                </>
              )}

              {mode === "ratio" && (
                <div className="ir-group">
                  <div className="ir-rowhead">
                    <span className="ir-labeltext">Pad to Aspect Ratio</span>
                    <span className="ir-meta-pill">
                      {target.w} × {target.h} px
                    </span>
                  </div>
                  <div className="ir-chips">
                    {RATIOS.map((v) => (
                      <button
                        key={v}
                        type="button"
                        className="ir-chip"
                        aria-pressed={ratio === v}
                        onClick={() => setRatio(v)}
                      >
                        {v === "none" ? "None" : v}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {(mode === "ratio" || (mode === "dims" && !linked)) && (
                <div className="ir-group">
                  <span className="ir-labeltext">Pad Color</span>
                  <div className="ir-colorrow">
                    {SWATCHES.map((color) => (
                      <button
                        key={color}
                        type="button"
                        className={color === "clear" ? "ir-swatch ir-swatch--clear" : "ir-swatch"}
                        style={color === "clear" ? undefined : { backgroundColor: color }}
                        aria-pressed={pad === color}
                        aria-label={color === "clear" ? "Transparent" : color}
                        onClick={() => setPad(color)}
                      />
                    ))}

                    <input
                      type="color"
                      className="ir-picker"
                      value={pad === "clear" ? "#ffffff" : pad}
                      onChange={(e) => setPad(e.target.value)}
                      aria-label="Custom pad colour"
                    />

                    <code className="ir-hex">
                      {pad === "clear" ? "Transparent" : pad.toUpperCase()}
                    </code>
                  </div>
                </div>
              )}

              <div className="ir-group">
                <label className="ir-labeltext" htmlFor="ir-quality">
                  {lossy ? `Quality: ${quality}% (${qualityLabel})` : "Quality: lossless (PNG)"}
                </label>
                <input
                  id="ir-quality"
                  className="scale-slider"
                  style={fill(quality, 30, 100)}
                  type="range"
                  min={30}
                  max={100}
                  disabled={!lossy}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                />
              </div>
            </div>
          </div>

          <div className="ir-foot">
            <button
              type="button"
              className="ir-chip"
              aria-pressed={showGrid}
              onClick={() => setShowGrid((g) => !g)}
            >
              Grid
            </button>

            <div className="ir-foot-actions">
              <button type="button" className="ir-reset" onClick={reset}>
                Reset
              </button>

              <button type="button" className="ir-go" onClick={download} disabled={busy}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 4v11m0 0l4-4m-4 4l-4-4M4.5 19.5h15" />
                </svg>
                <span>
                  {busy ? "Working…" : `Resize & Download${items.length > 1 ? " All" : ""}`}
                  <small>Processed locally • instant download</small>
                </span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}