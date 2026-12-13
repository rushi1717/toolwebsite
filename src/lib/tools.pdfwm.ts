import type { Tool } from "./tools";
import type { PdfWmConfig } from "@/components/tools/families/PdfWatermark";

const wt = (slug: string, name: string, icon: string, desc: string, keywords: string[], config: PdfWmConfig, tag?: "New"): Tool => ({
  slug, name, category: "watermark", icon, desc, keywords, tag, family: { type: "pdfwm", config },
});

export const PDFWM_TOOLS: Tool[] = [
  wt("pdf-watermark-analysis", "PDF Watermark Analyser", "Wa", "Report watermark annotations, layers and image objects.", ["watermark detect"], { op: "analyze" }, "New"),
  wt("pdf-remove-watermark-annotation", "Remove Watermark Annotations", "Wr", "Delete stamp and watermark annotations.", ["remove watermark"], { op: "strip-annots" }),
  wt("pdf-hide-watermark-layers", "Hide PDF Layers", "Wh", "Switch off optional content layers.", ["hide layers"], { op: "hide-layers" }),
  wt("pdf-whiteout", "PDF Whiteout Box", "Wb", "Cover any region with a white rectangle.", ["whiteout"], { op: "whiteout" }),
  wt("pdf-cover-watermark-corner", "Cover Corner Watermark", "Wc", "Hide a bottom-right logo watermark.", ["corner watermark"], { op: "cover-corner" }),
];
