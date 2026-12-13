import type { Tool } from "./tools";
import type { PdfOpsConfig } from "@/components/tools/families/PdfOps";

const pt = (slug: string, name: string, icon: string, desc: string, keywords: string[], config: PdfOpsConfig, tag?: "New" | "Popular"): Tool => ({
  slug, name, category: "pdf", icon, desc, keywords, tag, family: { type: "pdfops", config },
});

export const PDF_TOOLS: Tool[] = [
  pt("pdf-rotate", "Rotate PDF Pages", "Rt", "Turn chosen pages or every page.", ["rotate pdf"], { op: "rotate" }),
  pt("pdf-delete-pages", "Delete PDF Pages", "Dl", "Remove unwanted pages.", ["delete pages"], { op: "delete-pages" }),
  pt("pdf-extract-pages", "Extract PDF Pages", "Ex", "Save chosen pages as a new PDF.", ["extract pages"], { op: "extract-pages" }),
  pt("pdf-reverse-pages", "Reverse PDF Page Order", "Rv", "Flip the page order.", ["reverse pages"], { op: "reverse" }),
  pt("pdf-duplicate-pages", "Duplicate PDF Pages", "Dp", "Repeat pages within a document.", ["duplicate pages"], { op: "duplicate" }),
  pt("pdf-split-every", "Split PDF Every N Pages", "Sp", "Burst into chunks of a fixed size.", ["split pdf"], { op: "split-every" }, "Popular"),
  pt("pdf-split-ranges", "Split PDF by Ranges", "Sr", "One file per range, like 1-3;4-6.", ["split ranges"], { op: "split-ranges" }),
  pt("pdf-n-up", "N-up PDF", "Nu", "Fit several pages on one sheet.", ["n-up"], { op: "n-up" }),
  pt("pdf-booklet", "PDF Booklet Maker", "Bk", "Impose pages for folding.", ["booklet"], { op: "booklet" }),
  pt("pdf-crop", "Crop PDF Margins", "Cr", "Trim an even margin off every page.", ["crop pdf"], { op: "crop" }),
  pt("pdf-resize", "Resize PDF Pages", "Rs", "Scale pages onto A4 or Letter.", ["resize pdf"], { op: "resize" }),
  pt("pdf-margins", "Add PDF Margins", "Mg", "Add white space for binding.", ["pdf margins"], { op: "margins" }),
  pt("pdf-watermark", "Watermark PDF", "Wm", "Stamp diagonal text across pages.", ["watermark pdf"], { op: "watermark" }, "Popular"),
  pt("pdf-page-numbers", "Add PDF Page Numbers", "Pn", "Number the pages.", ["page numbers"], { op: "page-numbers" }),
  pt("pdf-header-footer", "PDF Header and Footer", "Hf", "Running header and page footer.", ["header footer"], { op: "header-footer" }),
  pt("pdf-interleave", "Interleave Two PDFs", "Il", "Front 1, back 1, front 2 and so on.", ["interleave"], { op: "interleave" }),
  pt("pdf-flatten", "Flatten PDF Form", "Fl", "Turn form fields into fixed content.", ["flatten pdf"], { op: "flatten" }),
  pt("pdf-remove-metadata", "Remove PDF Metadata", "Rm", "Clear author, producer and keywords.", ["remove metadata"], { op: "remove-metadata" }),
  pt("pdf-inspector", "PDF Inspector", "Pi", "Page count, page sizes and file size.", ["pdf info"], { op: "info" }),
];
