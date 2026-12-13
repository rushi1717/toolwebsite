"use client";

import { useState } from "react";
import { degrees, PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { Btn, Drop, ErrorNote, Field, Num, Sel, bytes, download } from "../ui";

export type PdfOpId =
  | "rotate" | "delete-pages" | "extract-pages" | "reverse" | "duplicate"
  | "split-every" | "split-ranges" | "n-up" | "booklet" | "crop" | "resize"
  | "margins" | "watermark" | "page-numbers" | "header-footer" | "interleave"
  | "flatten" | "remove-metadata" | "info";

export type PdfOpsConfig = { op: PdfOpId; size?: "a4" | "letter" };

const A4: [number, number] = [595.28, 841.89];
const LETTER: [number, number] = [612, 792];

const parseRange = (s: string, max: number): number[] => {
  if (!s.trim()) return Array.from({ length: max }, (_, i) => i);
  const out = new Set<number>();
  for (const part of s.split(",")) {
    const m = part.trim().match(/^(\d+)\s*-\s*(\d+)$/);
    if (m) {
      const a = Number(m[1]);
      const b = Number(m[2]);
      for (let i = Math.min(a, b); i <= Math.max(a, b); i++) if (i >= 1 && i <= max) out.add(i - 1);
    } else {
      const n = Number(part.trim());
      if (n >= 1 && n <= max) out.add(n - 1);
    }
  }
  return [...out].sort((x, y) => x - y);
};

const asBlob = (u: Uint8Array) => new Blob([u as unknown as BlobPart], { type: "application/pdf" });

export function PdfOps({ config }: { config: PdfOpsConfig }) {
  const [files, setFiles] = useState<File[]>([]);
  const [range, setRange] = useState("");
  const [num, setNum] = useState("1");
  const [text, setText] = useState("DRAFT");
  const [size, setSize] = useState<"a4" | "letter">(config.size ?? "a4");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [info, setInfo] = useState("");

  const op = config.op;
  const needsRange = ["rotate", "delete-pages", "extract-pages", "crop", "resize", "margins", "watermark", "page-numbers", "header-footer"].includes(op);
  const needsText = ["watermark", "header-footer"].includes(op);
  const needsNum = ["split-every", "n-up", "crop", "margins"].includes(op);
  const needsTwo = op === "interleave";

  const load = async (list: File[]) => {
    setFiles(list);
    setErr("");
    setInfo("");
  };

  const build = async () => {
    if (!files.length) throw new Error("Choose a PDF first.");
    const buf = await files[0].arrayBuffer();
    const src = await PDFDocument.load(buf, { ignoreEncryption: true });
    const total = src.getPageCount();
    const out = await PDFDocument.create();
    const font = await out.embedFont(StandardFonts.Helvetica);

    const copy = async (indices: number[]) => {
      const pages = await out.copyPages(src, indices);
      pages.forEach((pg) => out.addPage(pg));
    };

    switch (op) {
      case "info": {
        const sizes = src.getPages().map((pg) => {
          const { width, height } = pg.getSize();
          return `${Math.round(width)} x ${Math.round(height)} pt`;
        });
        const first = sizes[0] ?? "0 x 0 pt";
        return `Pages: ${total}\nFile size: ${bytes(files[0].size)}\nFirst page: ${first}\nLargest page: ${sizes.sort((a, b) => parseInt(b) - parseInt(a))[0] ?? "n/a"}`;
      }
      case "rotate": {
        const idx = parseRange(range, total);
        for (const i of idx) {
          const pg = src.getPage(i);
          pg.setRotation(degrees((pg.getRotation().angle + Number(num) * 90) % 360));
        }
        return [{ name: "rotated.pdf", blob: asBlob(await src.save()) }];
      }
      case "delete-pages": {
        const drop = new Set(parseRange(range, total));
        const keep = Array.from({ length: total }, (_, i) => i).filter((i) => !drop.has(i));
        if (!keep.length) throw new Error("That would delete every page.");
        await copy(keep);
        break;
      }
      case "extract-pages":
        await copy(parseRange(range, total));
        break;
      case "reverse":
        await copy(Array.from({ length: total }, (_, i) => total - 1 - i));
        break;
      case "duplicate": {
        const idx = parseRange(range, total);
        for (const i of idx) {
          await copy([i]);
          await copy([i]);
        }
        break;
      }
      case "split-every": {
        const n = Math.max(1, Math.floor(Number(num)) || 1);
        const parts: { name: string; blob: Blob }[] = [];
        for (let start = 0; start < total; start += n) {
          const part = await PDFDocument.create();
          const idx = Array.from({ length: Math.min(n, total - start) }, (_, k) => start + k);
          (await part.copyPages(src, idx)).forEach((pg) => part.addPage(pg));
          parts.push({ name: `part-${parts.length + 1}.pdf`, blob: asBlob(await part.save()) });
        }
        return parts;
      }
      case "split-ranges": {
        const parts: { name: string; blob: Blob }[] = [];
        for (const chunk of range.split(";")) {
          const idx = parseRange(chunk, total);
          if (!idx.length) continue;
          const part = await PDFDocument.create();
          (await part.copyPages(src, idx)).forEach((pg) => part.addPage(pg));
          parts.push({ name: `part-${parts.length + 1}.pdf`, blob: asBlob(await part.save()) });
        }
        if (!parts.length) throw new Error("Use ranges like 1-3;4-6;7");
        return parts;
      }
      case "n-up": {
        const per = Math.max(2, Math.min(16, Math.floor(Number(num)) || 2));
        const cols = per === 2 ? 1 : per <= 4 ? 2 : 4;
        const rows = Math.ceil(per / cols);
        const sheet = await PDFDocument.create();
        const [w, h] = size === "letter" ? LETTER : A4;
        for (let i = 0; i < total; i += per) {
          const page = sheet.addPage([w, h]);
          const cell = { w: w / cols, h: h / rows };
          for (let k = 0; k < per && i + k < total; k++) {
            const emb = await sheet.embedPage(src.getPage(i + k));
            const box = emb.scale(1);
            const s = Math.min((cell.w - 8) / box.width, (cell.h - 8) / box.height);
            page.drawPage(emb, {
              x: (k % cols) * cell.w + 4,
              y: h - Math.floor(k / cols) * cell.h - box.height * s - 4,
              xScale: s,
              yScale: s,
            });
          }
        }
        return [{ name: "n-up.pdf", blob: asBlob(await sheet.save()) }];
      }
      case "booklet": {
        const padded = total + ((4 - (total % 4)) % 4);
        const order: number[] = [];
        for (let i = 0; i < padded / 2; i++) {
          const a = padded - 1 - i;
          const b = i;
          if (a < total) order.push(a);
          if (b < total) order.push(b);
        }
        const sheet = await PDFDocument.create();
        for (let i = 0; i < order.length; i += 2) {
          const page = sheet.addPage(A4);
          for (let k = 0; k < 2 && i + k < order.length; k++) {
            const emb = await sheet.embedPage(src.getPage(order[i + k]));
            const box = emb.scale(1);
            const s = Math.min((A4[0] / 2 - 12) / box.width, (A4[1] - 24) / box.height);
            page.drawPage(emb, { x: k * (A4[0] / 2) + 6, y: (A4[1] - box.height * s) / 2, xScale: s, yScale: s });
          }
        }
        return [{ name: "booklet.pdf", blob: asBlob(await sheet.save()) }];
      }
      case "crop": {
        const m = Math.max(0, Math.floor(Number(num)) || 0);
        for (const pg of src.getPages()) {
          const { width, height } = pg.getSize();
          pg.setCropBox(m, m, Math.max(1, width - m * 2), Math.max(1, height - m * 2));
        }
        return [{ name: "cropped.pdf", blob: asBlob(await src.save()) }];
      }
      case "resize": {
        const target = size === "letter" ? LETTER : A4;
        const idx = parseRange(range, total);
        for (const i of idx) {
          const old = src.getPage(i);
          const box = old.getSize();
          const page = out.addPage([target[0], target[1]]);
          const emb = await out.embedPage(old);
          const s = Math.min(target[0] / box.width, target[1] / box.height);
          page.drawPage(emb, { x: (target[0] - box.width * s) / 2, y: (target[1] - box.height * s) / 2, xScale: s, yScale: s });
        }
        break;
      }
      case "margins": {
        const m = Math.max(0, Math.floor(Number(num)) || 0);
        const idx = parseRange(range, total);
        for (const i of idx) {
          const old = src.getPage(i);
          const box = old.getSize();
          const page = out.addPage([box.width + m * 2, box.height + m * 2]);
          const emb = await out.embedPage(old);
          page.drawPage(emb, { x: m, y: m, xScale: 1, yScale: 1 });
        }
        break;
      }
      case "watermark": {
        const idx = parseRange(range, total);
        for (const i of idx) {
          const page = src.getPage(i);
          const { width, height } = page.getSize();
          const fs = Math.max(14, Math.min(width, height) / 12);
          page.drawText(text || "DRAFT", {
            x: width * 0.08,
            y: height * 0.42,
            size: fs,
            font: await src.embedFont(StandardFonts.HelveticaBold),
            color: rgb(0.4, 0.45, 0.55),
            opacity: 0.22,
            rotate: degrees(35),
          });
        }
        return [{ name: "watermarked.pdf", blob: asBlob(await src.save()) }];
      }
      case "page-numbers": {
        const idx = parseRange(range, total);
        for (const i of idx) {
          const page = src.getPage(i);
          const { width } = page.getSize();
          page.drawText(`${i + 1} / ${total}`, { x: width / 2 - 18, y: 22, size: 10, font: await src.embedFont(StandardFonts.Helvetica), color: rgb(0.3, 0.3, 0.3) });
        }
        return [{ name: "numbered.pdf", blob: asBlob(await src.save()) }];
      }
      case "header-footer": {
        const idx = parseRange(range, total);
        for (const i of idx) {
          const page = src.getPage(i);
          const { width, height } = page.getSize();
          page.drawText(text || "Header", { x: 40, y: height - 24, size: 9, font, color: rgb(0.35, 0.35, 0.35) });
          page.drawText(`${i + 1}`, { x: width - 44, y: 18, size: 9, font, color: rgb(0.35, 0.35, 0.35) });
        }
        return [{ name: "headers.pdf", blob: asBlob(await src.save()) }];
      }
      case "interleave": {
        if (files.length < 2) throw new Error("Choose two PDFs.");
        const second = await PDFDocument.load(await files[1].arrayBuffer(), { ignoreEncryption: true });
        const max = Math.max(total, second.getPageCount());
        for (let i = 0; i < max; i++) {
          if (i < total) await copy([i]);
          if (i < second.getPageCount()) {
            const pgs = await out.copyPages(second, [i]);
            pgs.forEach((pg) => out.addPage(pg));
          }
        }
        break;
      }
      case "flatten": {
        try {
          src.getForm().flatten();
        } catch {
          throw new Error("This PDF has no form fields to flatten.");
        }
        return [{ name: "flattened.pdf", blob: asBlob(await src.save()) }];
      }
      case "remove-metadata": {
        src.setTitle("");
        src.setAuthor("");
        src.setSubject("");
        src.setKeywords([]);
        src.setCreator("");
        src.setProducer("");
        return [{ name: "cleaned.pdf", blob: asBlob(await src.save()) }];
      }
      default:
        break;
    }
    return [{ name: `${op}.pdf`, blob: asBlob(await out.save()) }];
  };

  const run = async () => {
    setBusy(true);
    setErr("");
    setInfo("");
    try {
      const result = await build();
      if (typeof result === "string") setInfo(result);
      else result.forEach((r, i) => setTimeout(() => download(r.blob, r.name), i * 350));
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="stack">
      <Drop accept="application/pdf,.pdf" multiple={needsTwo} onFiles={load}>
        <strong>{needsTwo ? "Drop two PDFs, or click to choose them" : "Drop a PDF here, or click to choose one"}</strong>
        <span className="muted">{files.length ? files.map((f) => f.name).join(", ") : "Nothing is uploaded."}</span>
      </Drop>
      <div className="row">
        {needsRange && <Field label="Pages (blank for all)"><input value={range} onChange={(e) => setRange(e.target.value)} placeholder="1-3, 7" /></Field>}
        {needsNum && <Num label={op === "split-every" ? "Pages per file" : op === "n-up" ? "Pages per sheet" : "Points"} value={num} onChange={setNum} min={1} step={1} />}
        {needsText && <Field label="Text"><input value={text} onChange={(e) => setText(e.target.value)} /></Field>}
        {(op === "n-up" || op === "resize") && (
          <Sel label="Paper" value={size} onChange={(v) => setSize(v as "a4" | "letter")} options={[["a4", "A4"], ["letter", "Letter"]]} />
        )}
      </div>
      {err && <ErrorNote>{err}</ErrorNote>}
      {info && <pre className="note-box">{info}</pre>}
      <div className="row">
        <Btn disabled={!files.length || busy} onClick={run}>{busy ? "Working..." : "Run and download"}</Btn>
        <Btn ghost onClick={() => { setFiles([]); setInfo(""); setErr(""); }}>Reset</Btn>
      </div>
    </div>
  );
}
