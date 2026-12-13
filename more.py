import re
from pathlib import Path

def w(p, s):
    Path(p).parent.mkdir(parents=True, exist_ok=True)
    Path(p).write_text(s, encoding="utf-8", newline="")

# 1. category id
p = Path("src/lib/tools.ts")
s = p.read_text(encoding="utf-8")
m = re.search(r"export type CategoryId =([^;]+);", s)
assert m, "CategoryId not found"
if '"watermark"' not in m.group(1):
    s = s[: m.end(1)] + ' | "watermark"' + s[m.end(1):]

# 2. category entry, inserted after pdf
if 'id: "watermark"' not in s:
    start = s.index("export const CATEGORIES")
    close = s.index("\n];", start)
    entry = (
        '\n  {\n'
        '    id: "watermark",\n'
        '    name: "Watermark Remover",\n'
        '    blurb: "Strip corner badges, stamps and PDF watermarks.",\n'
        '    icon: "Wm",\n'
        '  },'
    )
    s = s[:close] + entry + s[close:]
p.write_text(s, encoding="utf-8", newline="")
print("category added")

# 3. image badge tools, recategorised and expanded
w("src/lib/tools.gemini.ts", '''import type { Tool } from "./tools";
import type { GeminiConfig } from "@/components/tools/families/GeminiMark";

const gt = (slug: string, name: string, icon: string, desc: string, keywords: string[], config: GeminiConfig, tag?: "New" | "Popular"): Tool => ({
  slug, name, category: "watermark", icon, desc, keywords, tag, family: { type: "gemini", config },
});

export const GEMINI_TOOLS: Tool[] = [
  gt("gemini-watermark-remover", "Gemini Watermark Remover", "Gw", "Remove the sparkle badge from a Gemini image.", ["gemini watermark", "remove sparkle", "nano banana"], { corner: "br" }, "Popular"),
  gt("ai-image-watermark-remover", "AI Badge Remover (Any Corner)", "Aw", "Crop or patch a badge from any corner of any AI image.", ["ai watermark", "badge"], { corner: "br" }, "New"),
  gt("bing-image-creator-watermark-remover", "Bing Image Creator Watermark Remover", "Bi", "Remove the Bing and Copilot badge from the bottom left.", ["bing watermark", "copilot watermark", "designer"], { corner: "bl" }),
  gt("meta-ai-watermark-remover", "Meta AI Watermark Remover", "Ma", "Remove the Imagined with AI badge from the bottom left.", ["meta ai", "imagined with ai"], { corner: "bl" }),
  gt("adobe-firefly-watermark-remover", "Adobe Firefly Watermark Remover", "Af", "Remove the Firefly badge from the bottom left.", ["firefly watermark"], { corner: "bl" }),
  gt("ideogram-watermark-remover", "Ideogram Watermark Remover", "Id", "Remove the Ideogram badge from the bottom right.", ["ideogram watermark"], { corner: "br" }),
  gt("leonardo-ai-watermark-remover", "Leonardo AI Watermark Remover", "Le", "Remove the Leonardo badge from the bottom right.", ["leonardo watermark"], { corner: "br" }),
  gt("freepik-ai-watermark-remover", "Freepik AI Watermark Remover", "Fp", "Remove the Freepik badge from the corner.", ["freepik watermark"], { corner: "br" }),
  gt("playground-ai-watermark-remover", "Playground AI Watermark Remover", "Pl", "Remove the Playground badge from the corner.", ["playground watermark"], { corner: "br" }),
  gt("dalle-watermark-remover", "DALL-E Badge Remover", "De", "Remove a corner badge from a DALL-E export.", ["dalle watermark", "chatgpt image"], { corner: "br" }),
  gt("top-right-badge-remover", "Top Right Badge Remover", "Tr", "Remove a badge from the top right corner.", ["top right watermark"], { corner: "tr" }),
  gt("top-left-badge-remover", "Top Left Badge Remover", "Tl", "Remove a badge from the top left corner.", ["top left watermark"], { corner: "tl" }),
];
''')

# 4. pdf watermark tools, recategorised
w("src/lib/tools.pdfwm.ts", '''import type { Tool } from "./tools";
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
''')

# 5. report
s = Path("src/lib/tools.ts").read_text(encoding="utf-8")
print("union has watermark:", '"watermark"' in s.split("export const CATEGORIES")[0])
print("category entry:", 'id: "watermark"' in s)