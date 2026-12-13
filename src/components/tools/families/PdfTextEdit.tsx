"use client";

import { useEffect, useRef, useState } from "react";
import { PDFDocument, PDFDict, PDFFont, PDFName, StandardFonts, degrees, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import * as pdfjs from "pdfjs-dist";
import type { PDFDocumentProxy, PDFPageProxy } from "pdfjs-dist";

pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

const SCALE = 1.5;
const MAX_PAGES = 10;
const PAD = 1.6;

type RGB = [number, number, number];

type Run = {
  id: string;
  pageIndex: number;
  str: string;
  x: number;
  y: number;
  w: number;
  size: number;
  rotate: number;
  fontId: string;
  baseFont: string;
  fg: RGB;
  bg: RGB;
  left: number;
  top: number;
  width: number;
  height: number;
  leftPct: number;
  topPct: number;
  widthPct: number;
  heightPct: number;
};

type PageImg = { w: number; h: number; src: string };

function sampleColors(
  ctx: CanvasRenderingContext2D,
  box: { left: number; top: number; width: number; height: number }
): { fg: RGB; bg: RGB } {
  const fallback = { fg: [0, 0, 0] as RGB, bg: [255, 255, 255] as RGB };
  const x0 = Math.max(0, Math.floor(box.left));
  const y0 = Math.max(0, Math.floor(box.top));
  const w = Math.min(ctx.canvas.width - x0, Math.max(1, Math.ceil(box.width)));
  const h = Math.min(ctx.canvas.height - y0, Math.max(1, Math.ceil(box.height)));
  if (w <= 0 || h <= 0) return fallback;

  let data: Uint8ClampedArray;
  try {
    data = ctx.getImageData(x0, y0, w, h).data;
  } catch {
    return fallback;
  }

  const hist = new Map<string, { n: number; r: number; g: number; b: number }>();
  let total = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 140) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const key = `${r >> 4},${g >> 4},${b >> 4}`;
    const e = hist.get(key) ?? { n: 0, r: 0, g: 0, b: 0 };
    e.n++;
    e.r += r;
    e.g += g;
    e.b += b;
    hist.set(key, e);
    total++;
  }
  if (!total) return fallback;

  let bg: RGB = [255, 255, 255];
  let best = 0;
  for (const e of hist.values()) {
    if (e.n > best) {
      best = e.n;
      bg = [e.r / e.n, e.g / e.n, e.b / e.n];
    }
  }

  let fg: RGB = [0, 0, 0];
  let bestDist = 0;
  const floor = Math.max(2, total * 0.02);
  for (const e of hist.values()) {
    if (e.n < floor) continue;
    const c: RGB = [e.r / e.n, e.g / e.n, e.b / e.n];
    const d = Math.abs(c[0] - bg[0]) + Math.abs(c[1] - bg[1]) + Math.abs(c[2] - bg[2]);
    if (d > bestDist) {
      bestDist = d;
      fg = c;
    }
  }
  if (bestDist < 45) fg = bg[0] + bg[1] + bg[2] > 380 ? [0, 0, 0] : [255, 255, 255];
  return { fg, bg };
}

async function extractRuns(doc: PDFDocumentProxy, pageIndex: number): Promise<Run[]> {
  const page = await doc.getPage(pageIndex + 1);
  const vp1 = page.getViewport({ scale: 1 });
  const tc = await page.getTextContent();
  const out: Run[] = [];
  let n = 0;
  for (const raw of tc.items as any[]) {
    const str: string = raw.str ?? "";
    if (!str.trim()) continue;
    const t = raw.transform as number[];
    const size = Math.hypot(t[2], t[3]) || Math.hypot(t[0], t[1]) || 0;
    const w = typeof raw.width === "number" ? raw.width : 0;
    if (!isFinite(size) || size <= 0 || !isFinite(w) || w <= 0) continue;
    const pt = vp1.convertToViewportPoint(t[4], t[5]);
    const pw = vp1.width || 1;
    const ph = vp1.height || 1;
    out.push({
      id: `${pageIndex}:${n++}`,
      pageIndex,
      str,
      x: t[4],
      y: t[5],
      w,
      size,
      rotate: (Math.atan2(t[1], t[0]) * 180) / Math.PI,
      fontId: String(raw.fontName ?? ""),
      baseFont: "",
      fg: [0, 0, 0],
      bg: [255, 255, 255],
      left: pt[0] * SCALE,
      top: (pt[1] - size * 0.82) * SCALE,
      width: Math.max(w * SCALE, 6),
      height: Math.max(size * 1.18 * SCALE, 8),
      leftPct: (pt[0] / pw) * 100,
      topPct: ((pt[1] - size * 0.82) / ph) * 100,
      widthPct: (Math.max(w, 0.5) / pw) * 100,
      heightPct: (Math.max(size * 1.18, 1) / ph) * 100,
    });
  }
  return out;
}

function resolveBaseFont(page: PDFPageProxy, fontId: string): string {
  if (!fontId) return "";
  try {
    const f: any = page.commonObjs.get(fontId);
    return String(f?.name ?? f?.fallbackName ?? "").replace(/^\//, "");
  } catch {
    return "";
  }
}

function findFontDict(page: any, base: string): PDFDict | null {
  const res = page.node.Resources();
  const fonts = res?.lookup(PDFName.of("Font"), PDFDict);
  if (!fonts) return null;
  const want = base.replace(/^\//, "");
  for (const [, v] of fonts.entries()) {
    if (!(v instanceof PDFDict)) continue;
    const bf = v.get(PDFName.of("BaseFont"));
    if (bf && String(bf).replace(/^\//, "") === want) return v;
  }
  return null;
}

function stdFont(base: string) {
  const n = base.toLowerCase();
  const bold = /bold|black|heavy|semibold/.test(n);
  const italic = /italic|oblique/.test(n);
  if (/courier|mono/.test(n))
    return bold && italic
      ? StandardFonts.CourierBoldOblique
      : bold
        ? StandardFonts.CourierBold
        : italic
          ? StandardFonts.CourierOblique
          : StandardFonts.Courier;
  if (/times|serif|georgia|garamond|roman/.test(n))
    return bold && italic
      ? StandardFonts.TimesRomanBoldItalic
      : bold
        ? StandardFonts.TimesRomanBold
        : italic
          ? StandardFonts.TimesRomanItalic
          : StandardFonts.TimesRoman;
  return bold && italic
    ? StandardFonts.HelveticaBoldOblique
    : bold
      ? StandardFonts.HelveticaBold
      : italic
        ? StandardFonts.HelveticaOblique
        : StandardFonts.Helvetica;
}

export function PdfTextEdit(_props: { config?: any }) {
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [buf, setBuf] = useState<ArrayBuffer | null>(null);
  const [pages, setPages] = useState<PageImg[]>([]);
  const [runs, setRuns] = useState<Run[]>([]);
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [active, setActive] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [err, setErr] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [over, setOver] = useState(false);
  const docRef = useRef<PDFDocumentProxy | null>(null);

  useEffect(() => () => { docRef.current?.destroy(); }, []);

  async function onFile(f: File) {
    setErr("");
    setNote("");
    setRuns([]);
    setPages([]);
    setEdits({});
    setActive(null);
    setBuf(null);
    docRef.current?.destroy();
    docRef.current = null;
    try {
      const data = await f.arrayBuffer();
      const d = await pdfjs.getDocument({ data: data.slice(0) }).promise;
      docRef.current = d;
      setBuf(data);
      setDoc(d);
    } catch (e: any) {
      setDoc(null);
      setErr(
        e?.name === "PasswordException"
          ? "This PDF is password protected. Remove the password first."
          : `Could not open the PDF: ${e?.message ?? e}`
      );
    }
  }

  useEffect(() => {
    if (!doc) return;
    let cancelled = false;
    (async () => {
      const collected: Run[] = [];
      const imgs: PageImg[] = [];
      const count = Math.min(doc.numPages, MAX_PAGES);
      for (let i = 0; i < count; i++) {
        const page = await doc.getPage(i + 1);
        const vp = page.getViewport({ scale: SCALE });
        const canvas = document.createElement("canvas");
        canvas.width = Math.floor(vp.width);
        canvas.height = Math.floor(vp.height);
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) continue;
        await page.render({ canvasContext: ctx, viewport: vp }).promise;
        if (cancelled) return;
        const pageRuns = await extractRuns(doc, i);
        for (const r of pageRuns) {
          r.baseFont = resolveBaseFont(page, r.fontId);
          const s = sampleColors(ctx, r);
          r.fg = s.fg;
          r.bg = s.bg;
        }
        collected.push(...pageRuns);
        imgs.push({ w: canvas.width, h: canvas.height, src: canvas.toDataURL("image/png") });
      }
      if (cancelled) return;
      setPages(imgs);
      setRuns(collected);
    })();
    return () => { cancelled = true; };
  }, [doc]);

  function commit(r: Run) {
    setEdits((prev) => {
      const next = { ...prev };
      if (draft === r.str) delete next[r.id];
      else next[r.id] = draft;
      return next;
    });
    setActive(null);
  }

  async function save() {
    if (!buf) return;
    setBusy(true);
    setErr("");
    setNote("");
    try {
      const out = await PDFDocument.load(buf.slice(0), { ignoreEncryption: true });
      out.registerFontkit(fontkit);
      const outPages = out.getPages();
      const cache = new Map<string, PDFFont>();
      let shrunk = 0;
      let fallback = 0;

      const embedFor = async (pageIdx: number, base: string): Promise<PDFFont> => {
        const key = `${pageIdx}|${base}`;
        const hit = cache.get(key);
        if (hit) return hit;
        let font: PDFFont | null = null;
        const page = outPages[pageIdx];
        if (base && page) {
          const dict = findFontDict(page, base);
          const desc = dict?.lookup(PDFName.of("FontDescriptor"), PDFDict);
          for (const k of ["FontFile2", "FontFile3", "FontFile"]) {
            const ref = desc?.get(PDFName.of(k));
            if (!ref) continue;
            try {
              const stream: any = out.context.lookup(ref);
              const data: Uint8Array | undefined = stream?.contents;
              if (data && data.length) {
                font = await out.embedFont(data, { subset: true });
                break;
              }
            } catch {
              font = null;
            }
          }
        }
        if (!font) {
          font = await out.embedFont(stdFont(base));
          fallback++;
        }
        cache.set(key, font);
        return font;
      };

      for (const run of runs) {
        const val = edits[run.id];
        if (val === undefined || val === run.str) continue;
        const page = outPages[run.pageIndex];
        if (!page) continue;

        const size = run.size;
        const text = val.replace(/[\r\n]+/g, " ");

        page.drawRectangle({
          x: run.x - PAD,
          y: run.y - size * 0.28 - PAD,
          width: run.w + PAD * 2,
          height: size * 1.12 + PAD * 2,
          color: rgb(run.bg[0] / 255, run.bg[1] / 255, run.bg[2] / 255),
        });

        let font = await embedFor(run.pageIndex, run.baseFont);
        let drawSize = size;
        try {
          const measured = font.widthOfTextAtSize(text, size);
          if (measured > run.w * 1.02) {
            drawSize = Math.max(3, size * (run.w / measured));
            shrunk++;
          }
        } catch {
          font = await out.embedFont(StandardFonts.Helvetica);
          drawSize = size;
          fallback++;
        }

        const opts = {
          x: run.x,
          y: run.y,
          size: drawSize,
          font,
          color: rgb(run.fg[0] / 255, run.fg[1] / 255, run.fg[2] / 255),
          rotate: degrees(run.rotate),
        };
        try {
          page.drawText(text, opts);
        } catch {
          const helv = await out.embedFont(StandardFonts.Helvetica);
          page.drawText(text.replace(/[^\x00-\xFF]/g, "?"), { ...opts, font: helv });
          fallback++;
        }
      }

      const bytesOut = await out.save();
      const url = URL.createObjectURL(new Blob([bytesOut as BlobPart], { type: "application/pdf" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = "edited.pdf";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);

      const bits: string[] = [];
      if (shrunk) bits.push(`${shrunk} line(s) were longer than the original and were reduced in size to fit`);
      if (fallback) bits.push(`${fallback} line(s) could not reuse the document font and fell back to a standard one`);
      if (bits.length) setNote(bits.join("; ") + ".");
    } catch (e: any) {
      setErr(`Save failed: ${e?.message ?? e}`);
    } finally {
      setBusy(false);
    }
  }

  const editCount = Object.keys(edits).length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 860 }}>
      <div
        role="button"
        tabIndex={0}
        onClick={() => fileRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") fileRef.current?.click();
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          const f = e.dataTransfer.files?.[0];
          if (f) onFile(f);
        }}
        style={{
          border: `2px dashed ${over ? "#a8452c" : "#c9c9c9"}`,
          borderRadius: 8,
          padding: doc ? "14px 16px" : "26px 16px",
          textAlign: "center",
          cursor: "pointer",
          fontSize: 14,
          background: over ? "rgba(168,69,44,0.06)" : "transparent",
        }}
      >
        <strong>{doc ? "Choose another PDF" : "Drop a PDF here"}</strong>
        {!doc && " or click to pick one"}
        <div style={{ fontSize: 12, opacity: 0.65, marginTop: 4 }}>Processed in the tab, never uploaded</div>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="application/pdf"
        style={{ display: "none" }}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
        }}
      />

      <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5, opacity: 0.75 }}>
        Click any line to retype it. The replacement keeps the original font, size, colour and angle; the old line is
        filled with the surrounding background colour. Machine-generated PDFs only — scanned pages have no text layer.
        First {MAX_PAGES} pages.
      </p>

      {err && <p className="note-box">{err}</p>}
      {note && <p className="note-box">{note}</p>}

      {doc && (
        <div className="row">
          <button className="btn" onClick={save} disabled={busy || !editCount}>
            {busy ? "Saving..." : `Save edited PDF${editCount ? ` (${editCount})` : ""}`}
          </button>
          <button className="btn" onClick={() => { setEdits({}); setActive(null); }} disabled={!editCount}>
            Reset edits
          </button>
        </div>
      )}

      {pages.map((p, i) => (
        <div key={i} style={{ marginBottom: 16 }}>
          <div style={{ position: "relative", width: "100%", maxWidth: p.w, aspectRatio: `${p.w} / ${p.h}`, border: "1px solid #d8d8d8", borderRadius: 4, overflow: "hidden" }}>
            <img src={p.src} alt="" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", display: "block" }} />
            {runs
              .filter((r) => r.pageIndex === i)
              .map((r) =>
                active === r.id ? (
                  <input
                    key={r.id}
                    autoFocus
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onBlur={() => commit(r)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        commit(r);
                      }
                      if (e.key === "Escape") setActive(null);
                    }}
                    style={{
                      position: "absolute",
                      left: `${r.leftPct}%`,
                      top: `${r.topPct}%`,
                      width: `${Math.max(r.widthPct, 12)}%`,
                      fontSize: Math.max(r.height * 0.72, 10),
                      zIndex: 3,
                    }}
                  />
                ) : (
                  <button
                    key={r.id}
                    type="button"
                    title={r.str}
                    onClick={() => {
                      setActive(r.id);
                      setDraft(edits[r.id] ?? r.str);
                    }}
                    style={{
                      position: "absolute",
                      left: `${r.leftPct}%`,
                      top: `${r.topPct}%`,
                      width: `${r.widthPct}%`,
                      height: `${r.heightPct}%`,
                      padding: 0,
                      border: "none",
                      boxSizing: "border-box",
                      cursor: "text",
                      zIndex: 2,
                      background:
                        edits[r.id] !== undefined ? "rgba(255, 214, 0, 0.32)" : "rgba(0, 120, 255, 0.07)",
                    }}
                  />
                )
              )}
          </div>
        </div>
      ))}
    </div>
  );
}

export default PdfTextEdit;
