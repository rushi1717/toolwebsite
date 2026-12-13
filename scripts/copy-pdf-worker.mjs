import { copyFileSync, cpSync, mkdirSync } from "node:fs";

mkdirSync("public/pdfjs/standard_fonts", { recursive: true });
copyFileSync("node_modules/pdfjs-dist/build/pdf.worker.min.mjs", "public/pdf.worker.min.mjs");
cpSync("node_modules/pdfjs-dist/standard_fonts", "public/pdfjs/standard_fonts", { recursive: true });
cpSync("node_modules/pdfjs-dist/cmaps", "public/pdfjs/cmaps", { recursive: true });
console.log("pdfjs assets copied");
