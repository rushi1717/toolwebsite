"use client";

import { useState } from "react";
import { PDFArray, PDFDict, PDFDocument, PDFName, rgb } from "pdf-lib";
import { Btn, Drop, ErrorNote, Field, Num, download } from "../ui";

export type PdfWmOpId = "analyze" | "strip-annots" | "hide-layers" | "whiteout" | "cover-corner";
export type PdfWmConfig = { op: PdfWmOpId };

const asBlob = (u: Uint8Array) => new Blob([u as unknown as BlobPart], { type: "application/pdf" });

const nameOf = (doc: PDFDocument, ref: unknown): string => {
  try {
    const obj = doc.context.lookup(ref as never);
    if (!(obj instanceof PDFDict)) return "?";
    const sub = obj.get(PDFName.of("Subtype"));
    return sub ? sub.toString().replace("/", "") : "?";
  } catch {
    return "?";
  }
};

export function PdfWatermark({ config }: { config: PdfWmConfig }) {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [report, setReport] = useState("");
  const [x, setX] = useState("60");
  const [y, setY] = useState("80");
  const [w, setW] = useState("38");
  const [h, setH] = useState("18");

  const analyze = async () => {
    if (!file) throw new Error("Choose a PDF first.");
    const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
    const lines: string[] = [];
    let annots = 0;
    doc.getPages().forEach((page, i) => {
      const arr = page.node.Annots();
      if (arr) {
        for (let k = 0; k < arr.size(); k++) {
          const kind = nameOf(doc, arr.get(k));
          if (kind !== "Link") {
            annots++;
            lines.push(`Page ${i + 1}: annotation /${kind}`);
          }
        }
      }
      const res = page.node.Resources();
      const xo = res?.get(PDFName.of("XObject"));
      if (xo instanceof PDFDict) {
        const keys = xo.keys().map((k) => k.toString().replace("/", ""));
        if (keys.length) lines.push(`Page ${i + 1}: ${keys.length} image object(s) - ${keys.slice(0, 6).join(", ")}`);
      }
    });
    const ocp = doc.catalog.get(PDFName.of("OCProperties"));
    if (ocp instanceof PDFDict) {
      const groups = ocp.get(PDFName.of("OCGs"));
      if (groups instanceof PDFArray) lines.push(`Layers: ${groups.size()} optional content group(s)`);
    }
    return `Pages: ${doc.getPageCount()}\nRemovable annotations: ${annots}\n\n${lines.slice(0, 40).join("\n") || "Nothing obvious found. Use the whiteout tool."}`;
  };

  const stripAnnots = async () => {
    if (!file) throw new Error("Choose a PDF first.");
    const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
    let removed = 0;
    for (const page of doc.getPages()) {
      const arr = page.node.Annots();
      if (!arr) continue;
      for (let k = arr.size() - 1; k >= 0; k--) {
        const kind = nameOf(doc, arr.get(k));
        if (["Watermark", "Stamp", "FreeText", "Square", "Widget"].includes(kind)) {
          arr.remove(k);
          removed++;
        }
      }
    }
    if (!removed) throw new Error("No watermark or stamp annotations found on this PDF.");
    return { blob: asBlob(await doc.save()), name: "no-annotations.pdf" };
  };

  const hideLayers = async () => {
    if (!file) throw new Error("Choose a PDF first.");
    const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
    const ocp = doc.catalog.get(PDFName.of("OCProperties"));
    if (!(ocp instanceof PDFDict)) throw new Error("This PDF has no optional content layers.");
    const groups = ocp.get(PDFName.of("OCGs"));
    if (!(groups instanceof PDFArray)) throw new Error("No layers to hide.");
    let cfg = ocp.get(PDFName.of("D"));
    if (!(cfg instanceof PDFDict)) {
      cfg = doc.context.obj({});
      ocp.set(PDFName.of("D"), cfg as PDFDict);
    }
    const d = cfg as PDFDict;
    const off = doc.context.obj([]) as PDFArray;
    for (let i = 0; i < groups.size(); i++) off.push(groups.get(i) as never);
    d.set(PDFName.of("OFF"), off);
    return { blob: asBlob(await doc.save()), name: "layers-hidden.pdf" };
  };

  const whiteout = async (preset: boolean) => {
    if (!file) throw new Error("Choose a PDF first.");
    const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
    for (const page of doc.getPages()) {
      const size = page.getSize();
      const px = preset ? 58 : Number(x);
      const py = preset ? 78 : Number(y);
      const pw = preset ? 40 : Number(w);
      const ph = preset ? 20 : Number(h);
      page.drawRectangle({
        x: (size.width * px) / 100,
        y: size.height - (size.height * (py + ph)) / 100,
        width: (size.width * pw) / 100,
        height: (size.height * ph) / 100,
        color: rgb(1, 1, 1),
        opacity: 1,
      });
    }
    return { blob: asBlob(await doc.save()), name: "whiteout.pdf" };
  };

  const run = async () => {
    setBusy(true);
    setErr("");
    setReport("");
    try {
      if (config.op === "analyze") {
        setReport(await analyze());
        return;
      }
      const out =
        config.op === "strip-annots" ? await stripAnnots()
        : config.op === "hide-layers" ? await hideLayers()
        : await whiteout(config.op === "cover-corner");
      download(out.blob, out.name);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="stack">
      <Drop accept="application/pdf,.pdf" onFiles={(f) => { setFile(f[0] ?? null); setReport(""); setErr(""); }}>
        <strong>Drop a PDF here, or click to choose one</strong>
        <span className="muted">{file ? file.name : "Nothing is uploaded."}</span>
      </Drop>
      {config.op === "whiteout" && (
        <div className="row">
          <Num label="Left %" value={x} onChange={setX} min={0} />
          <Num label="Top %" value={y} onChange={setY} min={0} />
          <Num label="Width %" value={w} onChange={setW} min={1} />
          <Num label="Height %" value={h} onChange={setH} min={1} />
        </div>
      )}
      {err && <ErrorNote>{err}</ErrorNote>}
      {report && <pre className="note-box">{report}</pre>}
      <div className="row">
        <Btn disabled={!file || busy} onClick={run}>
          {busy ? "Working..." : config.op === "analyze" ? "Analyse PDF" : "Run and download"}
        </Btn>
      </div>
      {config.op === "analyze" && <p className="field-hint">Run this first: it tells you whether annotations or layers exist before you try removing anything.</p>}
      {config.op !== "analyze" && <p className="field-hint">Whiteout paints a white rectangle over the area. It hides the watermark visually and leaves the text underneath selectable.</p>}
    </div>
  );
}
