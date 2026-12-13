"use client";

import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { Btn, Drop, ErrorNote, Seg, bytes, download } from "./ui";

function FileList({ files, setFiles }: { files: File[]; setFiles: (f: File[]) => void }) {
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= files.length) return;
    const c = [...files];
    [c[i], c[j]] = [c[j], c[i]];
    setFiles(c);
  };
  return (
    <ol className="filelist">
      {files.map((f, i) => (
        <li key={`${f.name}-${f.size}-${i}`}>
          <span className="fname">{f.name}</span>
          <span className="muted">{bytes(f.size)}</span>
          <span className="fbtns">
            <Btn ghost small disabled={i === 0} onClick={() => move(i, -1)}>Up</Btn>
            <Btn ghost small disabled={i === files.length - 1} onClick={() => move(i, 1)}>Down</Btn>
            <Btn ghost small onClick={() => setFiles(files.filter((_, k) => k !== i))}>Remove</Btn>
          </span>
        </li>
      ))}
    </ol>
  );
}

const asBlob = (u8: Uint8Array) => new Blob([u8 as BlobPart], { type: "application/pdf" });

export function MergePdf() {
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const add = (f: File[]) => setFiles((p) => [...p, ...f.filter((x) => x.type === "application/pdf" || x.name.toLowerCase().endsWith(".pdf"))]);
  const run = async () => {
    setBusy(true); setErr("");
    try {
      const out = await PDFDocument.create();
      for (const f of files) {
        let src: PDFDocument;
        try { src = await PDFDocument.load(await f.arrayBuffer()); }
        catch { throw new Error(`"${f.name}" could not be read. It may be password-protected or damaged.`); }
        (await out.copyPages(src, src.getPageIndices())).forEach((p) => out.addPage(p));
      }
      download(asBlob(await out.save()), "merged.pdf");
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="stack">
      <Drop accept="application/pdf,.pdf" multiple onFiles={add}>
        <strong>Drop PDF files here, or click to choose them</strong>
        <span className="muted">You can add more files at any time. Nothing is uploaded.</span>
      </Drop>
      {files.length > 0 && <FileList files={files} setFiles={setFiles} />}
      {err && <ErrorNote>{err}</ErrorNote>}
      <div className="row">
        <Btn disabled={files.length < 2 || busy} onClick={run}>{busy ? "Merging..." : "Merge and download"}</Btn>
        {files.length === 1 && <span className="muted">Add at least one more PDF.</span>}
      </div>
    </div>
  );
}

async function toPng(f: File): Promise<Uint8Array> {
  const url = URL.createObjectURL(f);
  try {
    const im = new Image();
    im.src = url;
    await im.decode();
    const c = document.createElement("canvas");
    c.width = im.naturalWidth; c.height = im.naturalHeight;
    c.getContext("2d")!.drawImage(im, 0, 0);
    const b: Blob = await new Promise((res, rej) => c.toBlob((x) => (x ? res(x) : rej(new Error("convert"))), "image/png"));
    return new Uint8Array(await b.arrayBuffer());
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function ImagesToPdf() {
  const [files, setFiles] = useState<File[]>([]);
  const [page, setPage] = useState<"fit" | "a4">("a4");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const add = (f: File[]) => setFiles((p) => [...p, ...f.filter((x) => x.type.startsWith("image/"))]);
  const run = async () => {
    setBusy(true); setErr("");
    try {
      const doc = await PDFDocument.create();
      for (const f of files) {
        let image;
        try {
          if (f.type === "image/jpeg") image = await doc.embedJpg(new Uint8Array(await f.arrayBuffer()));
          else if (f.type === "image/png") image = await doc.embedPng(new Uint8Array(await f.arrayBuffer()));
          else image = await doc.embedPng(await toPng(f));
        } catch { throw new Error(`"${f.name}" could not be read as an image.`); }
        if (page === "fit") {
          const pg = doc.addPage([image.width * 0.75, image.height * 0.75]);
          pg.drawImage(image, { x: 0, y: 0, width: pg.getWidth(), height: pg.getHeight() });
        } else {
          const [pw, ph, m] = [595.28, 841.89, 28];
          const s = Math.min((pw - 2 * m) / image.width, (ph - 2 * m) / image.height);
          const [dw, dh] = [image.width * s, image.height * s];
          doc.addPage([pw, ph]).drawImage(image, { x: (pw - dw) / 2, y: (ph - dh) / 2, width: dw, height: dh });
        }
      }
      download(asBlob(await doc.save()), "images.pdf");
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="stack">
      <Drop accept="image/*" multiple onFiles={add}>
        <strong>Drop images here, or click to choose them</strong>
        <span className="muted">JPG and PNG are used as they are. Other formats are converted first.</span>
      </Drop>
      {files.length > 0 && <FileList files={files} setFiles={setFiles} />}
      <Seg label="Page size" value={page} onChange={setPage} options={[["a4", "A4 page, image centered"], ["fit", "Page fits each image"]]} />
      {err && <ErrorNote>{err}</ErrorNote>}
      <div className="row">
        <Btn disabled={files.length < 1 || busy} onClick={run}>{busy ? "Creating..." : "Create PDF"}</Btn>
      </div>
    </div>
  );
}
