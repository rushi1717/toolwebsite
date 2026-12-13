import type { Tool } from "./tools";

const et = (slug: string, name: string, icon: string, desc: string, keywords: string[], tag?: "New" | "Popular"): Tool => ({
  slug, name, category: "pdf", icon, desc, keywords, tag, family: { type: "pdfedit", config: {} },
});

export const PDFEDIT_TOOLS: Tool[] = [
  et("pdf-text-editor", "PDF Text Editor", "Pe", "Click a line in a PDF and retype it.", ["edit pdf text", "change pdf text"], "Popular"),
  et("pdf-line-editor", "PDF Line Editor", "Pl", "Replace single lines of text in a PDF.", ["edit pdf line"], "New"),
];
