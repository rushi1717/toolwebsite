"use client";

import { useRef, useState } from "react";
import { PDFDocument } from "pdf-lib";
import * as pdfjs from "pdfjs-dist";

pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

type Kind = { multiple: boolean; accept: string; hasLimit: boolean; label: string; hint: string };

const KINDS: Record<string, Kind> = {
  "pdf-compress": { multiple: false, accept: "application/pdf", hasLimit: true, label: "PDF file", hint: "Pages are re-rendered as JPEG until the file drops under the target size. Text stops being selectable." },
  "image-compress-portal": { multiple: false, accept: "image/*", hasLimit: true, label: "Image", hint: "Re-encoded as JPEG at falling quality until it fits. Transparency becomes white." },
  "image-to-pdf": { multiple: true, accept: "image/*", hasLimit: false, label: "Images, in order", hint: "Each image becomes one page, sized to the image." },
  "merge-pdf-portal": { multiple: true, accept: "application/pdf", hasLimit: false, label: "PDF files, in order", hint: "Pages are concatenated in the order chosen." },
  "strip-metadata": { multiple: false, accept: "application/pdf", hasLimit: false, label: "PDF file", hint: "Clears title, author, subject, keywords, creator and producer." },
  "signature-transparent": { multiple: false, accept: "image/*", hasLimit: false, label: "Signature image", hint: "Near-white pixels become transparent, producing a PNG for pasting on forms." },
};

function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

async function renderPages(file: File, dpi: number, quality: number) {
  const data = await file.arrayBuffer();
  const src = await pdfjs.getDocument({ data: data.slice(0) }).promise;
  const out = await PDFDocument.create();
  for (let i = 0; i < src.numPages; i++) {
    const page = await src.getPage(i + 1);
    const vp = page.getViewport({ scale: dpi / 72 });
    const c = document.createElement("canvas");
    c.width = Math.floor(vp.width);
    c.height = Math.floor(vp.height);
    const ctx = c.getContext("2d");
    if (!ctx) continue;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, c.width, c.height);
    await page.render({ canvasContext: ctx, viewport: vp }).promise;
    const blob: Blob = await new Promise((r) => c.toBlob((b) => r(b as Blob), "image/jpeg", quality));
    const img = await out.embedJpg(await blob.arrayBuffer());
    const p = out.addPage([vp.width / (dpi / 72), vp.height / (dpi / 72)]);
    p.drawImage(img, { x: 0, y: 0, width: p.getWidth(), height: p.getHeight() });
  }
  return out.save();
}

export function StudentDocs({ config }: { config: { kind: string } }) {
  const kind = KINDS[config.kind];
  const [files, setFiles] = useState<File[]>([]);
  const [limit, setLimit] = useState("200");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const input = useRef<HTMLInputElement | null>(null);

  async function run() {
    if (!kind || !files.length) return;
    setBusy(true);
    setErr("");
    setMsg("");
    try {
      if (config.kind === "pdf-compress") {
        const target = Number(limit) || 200;
        let bytes: any = new Uint8Array();
        let quality = 0.8;
        let dpi = 120;
        for (let i = 0; i < 9; i++) {
          bytes = await renderPages(files[0], dpi, quality);
          if (bytes.length / 1024 <= target) break;
          quality = Math.max(0.3, quality - 0.12);
          if (i >= 4) dpi = Math.max(72, dpi - 20);
        }
        save(new Blob([bytes as BlobPart], { type: "application/pdf" }), "compressed.pdf");
        setMsg(`Result: ${(bytes.length / 1024).toFixed(0)} KB${bytes.length / 1024 <= target ? "" : " (target not reached, lowest settings used)"}`);
      } else if (config.kind === "image-compress-portal") {
        const target = Number(limit) || 200;
        const bitmap = await createImageBitmap(files[0]);
        const c = document.createElement("canvas");
        c.width = bitmap.width;
        c.height = bitmap.height;
        const ctx = c.getContext("2d");
        if (!ctx) throw new Error("Canvas unavailable");
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(bitmap, 0, 0);
        let quality = 0.9;
        let blob: Blob | null = null;
        for (let i = 0; i < 10; i++) {
          blob = await new Promise((r) => c.toBlob((b) => r(b), "image/jpeg", quality));
          if (blob && blob.size / 1024 <= target) break;
          quality = Math.max(0.2, quality - 0.1);
        }
        if (!blob) throw new Error("Encoding failed");
        save(blob, "compressed.jpg");
        setMsg(`Result: ${(blob.size / 1024).toFixed(0)} KB`);
      } else if (config.kind === "image-to-pdf") {
        const out = await PDFDocument.create();
        for (const f of files) {
          const bytes = await f.arrayBuffer();
          const img = f.type.includes("png") ? await out.embedPng(bytes) : await out.embedJpg(bytes);
          const p = out.addPage([img.width, img.height]);
          p.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
        }
        save(new Blob([(await out.save()) as BlobPart], { type: "application/pdf" }), "images.pdf");
        setMsg(`${files.length} image(s) combined.`);
      } else if (config.kind === "merge-pdf") {
        const out = await PDFDocument.create();
        for (const f of files) {
          const src = await PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true });
          const pages = await out.copyPages(src, src.getPageIndices());
          pages.forEach((p) => out.addPage(p));
        }
        save(new Blob([(await out.save()) as BlobPart], { type: "application/pdf" }), "merged.pdf");
        setMsg(`${files.length} file(s) merged.`);
      } else if (config.kind === "strip-metadata") {
        const doc = await PDFDocument.load(await files[0].arrayBuffer(), { ignoreEncryption: true });
        doc.setTitle("");
        doc.setAuthor("");
        doc.setSubject("");
        doc.setKeywords([]);
        doc.setCreator("");
        doc.setProducer("");
        save(new Blob([(await doc.save()) as BlobPart], { type: "application/pdf" }), "clean.pdf");
        setMsg("Metadata cleared.");
      } else if (config.kind === "signature-transparent") {
        const bitmap = await createImageBitmap(files[0]);
        const c = document.createElement("canvas");
        c.width = bitmap.width;
        c.height = bitmap.height;
        const ctx = c.getContext("2d");
        if (!ctx) throw new Error("Canvas unavailable");
        ctx.drawImage(bitmap, 0, 0);
        const data = ctx.getImageData(0, 0, c.width, c.height);
        const d = data.data;
        for (let i = 0; i < d.length; i += 4) {
          const lum = (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114);
          if (lum > 232) d[i + 3] = 0;
          else if (lum > 200) d[i + 3] = Math.round(((232 - lum) / 32) * 255);
        }
        ctx.putImageData(data, 0, 0);
        const blob: Blob | null = await new Promise((r) => c.toBlob((b) => r(b), "image/png"));
        if (!blob) throw new Error("Encoding failed");
        save(blob, "signature.png");
        setMsg("Background removed.");
      }
    } catch (e: any) {
      setErr(e?.message ?? String(e));
    } finally {
      setBusy(false);
    }
  }

  if (!kind) return <p className="note-box">Unknown tool.</p>;

  return (
    <div className="stack" style={{ maxWidth: 700 }}>
      <label className="field">
        <span>{kind.label}</span>
        <input
          ref={input}
          type="file"
          accept={kind.accept}
          multiple={kind.multiple}
          onChange={(e) => {
            setFiles(Array.from(e.target.files ?? []));
            setMsg("");
            setErr("");
          }}
        />
      </label>
      {kind.hasLimit && (
        <label className="field">
          <span>Target size (KB)</span>
          <input value={limit} inputMode="numeric" onChange={(e) => setLimit(e.target.value)} />
        </label>
      )}
      <div className="row">
        <button className="btn" onClick={run} disabled={busy || !files.length}>
          {busy ? "Working..." : "Process"}
        </button>
      </div>
      <p className="field-hint">{kind.hint}</p>
      {err && <p className="note-box">{err}</p>}
      {msg && <p className="note-box">{msg}</p>}
    </div>
  );
}

export default StudentDocs;
