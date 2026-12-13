import re
import zipfile
from pathlib import Path


def w(p, s):
    Path(p).parent.mkdir(parents=True, exist_ok=True)
    Path(p).write_text(s, encoding="utf-8", newline="")


RENDERER = '''"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import { getTool } from "@/lib/tools";
import { FAMILY_COMPONENTS } from "./families";

const Loading = () => <p className="muted">Loading tool...</p>;

const TOOL_COMPONENTS: Record<string, ComponentType> = {
  "word-counter": dynamic(() => import("./tools/text").then((m) => m.WordCounter), { loading: Loading }),
  "case-converter": dynamic(() => import("./tools/text").then((m) => m.CaseConverter), { loading: Loading }),
  "remove-duplicate-lines": dynamic(() => import("./tools/text").then((m) => m.RemoveDuplicateLines), { loading: Loading }),
  "sort-lines": dynamic(() => import("./tools/text").then((m) => m.SortLines), { loading: Loading }),
  "find-replace": dynamic(() => import("./tools/text").then((m) => m.FindReplace), { loading: Loading }),
  "slug-generator": dynamic(() => import("./tools/text").then((m) => m.SlugGenerator), { loading: Loading }),
  "lorem-ipsum": dynamic(() => import("./tools/text").then((m) => m.LoremIpsum), { loading: Loading }),
  "json-formatter": dynamic(() => import("./tools/dev").then((m) => m.JsonFormatter), { loading: Loading }),
  "base64": dynamic(() => import("./tools/dev").then((m) => m.Base64Tool), { loading: Loading }),
  "url-encoder": dynamic(() => import("./tools/dev").then((m) => m.UrlEncoder), { loading: Loading }),
  "hash-generator": dynamic(() => import("./tools/dev").then((m) => m.HashGenerator), { loading: Loading }),
  "uuid-generator": dynamic(() => import("./tools/dev").then((m) => m.UuidGenerator), { loading: Loading }),
  "timestamp-converter": dynamic(() => import("./tools/dev").then((m) => m.TimestampConverter), { loading: Loading }),
  "jwt-decoder": dynamic(() => import("./tools/dev").then((m) => m.JwtDecoder), { loading: Loading }),
  "regex-tester": dynamic(() => import("./tools/dev").then((m) => m.RegexTester), { loading: Loading }),
  "percentage-calculator": dynamic(() => import("./tools/calc").then((m) => m.PercentageCalculator), { loading: Loading }),
  "age-calculator": dynamic(() => import("./tools/calc").then((m) => m.AgeCalculator), { loading: Loading }),
  "bmi-calculator": dynamic(() => import("./tools/calc").then((m) => m.BmiCalculator), { loading: Loading }),
  "emi-calculator": dynamic(() => import("./tools/calc").then((m) => m.EmiCalculator), { loading: Loading }),
  "sip-calculator": dynamic(() => import("./tools/calc").then((m) => m.SipCalculator), { loading: Loading }),
  "gst-calculator": dynamic(() => import("./tools/calc").then((m) => m.GstCalculator), { loading: Loading }),
  "unit-converter": dynamic(() => import("./tools/convert").then((m) => m.UnitConverter), { loading: Loading }),
  "color-converter": dynamic(() => import("./tools/convert").then((m) => m.ColorConverter), { loading: Loading }),
  "number-base-converter": dynamic(() => import("./tools/convert").then((m) => m.NumberBaseConverter), { loading: Loading }),
  "csv-json-converter": dynamic(() => import("./tools/convert").then((m) => m.CsvJsonConverter), { loading: Loading }),
  "password-generator": dynamic(() => import("./tools/generate").then((m) => m.PasswordGenerator), { loading: Loading }),
  "qr-code-generator": dynamic(() => import("./tools/generate").then((m) => m.QrCodeGenerator), { loading: Loading }),
  "image-resizer": dynamic(() => import("./tools/image").then((m) => m.ImageResizer), { loading: Loading }),
  "image-compressor": dynamic(() => import("./tools/image").then((m) => m.ImageCompressor), { loading: Loading }),
  "image-converter": dynamic(() => import("./tools/image").then((m) => m.ImageConverter), { loading: Loading }),
  "merge-pdf": dynamic(() => import("./tools/pdf").then((m) => m.MergePdf), { loading: Loading }),
  "images-to-pdf": dynamic(() => import("./tools/pdf").then((m) => m.ImagesToPdf), { loading: Loading }),
};

export function ToolRenderer({ slug }: { slug: string }) {
  const tool = getTool(slug);
  if (tool?.family) {
    const Engine = FAMILY_COMPONENTS[tool.family.type];
    return Engine ? <Engine config={tool.family.config as never} /> : null;
  }
  const Tool = TOOL_COMPONENTS[slug];
  return Tool ? <Tool /> : null;
}
'''

# The page imports "@/components/ToolRenderer". Keep both paths valid:
#   src/components/ToolRenderer.tsx       -> "./families"
#   src/components/tools/ToolRenderer.tsx -> "../families"
w("src/components/ToolRenderer.tsx", RENDERER)
w("src/components/tools/ToolRenderer.tsx", RENDERER.replace('"./families"', '"../families"'))
print("wrote ToolRenderer at both paths")

TOOLS = r'''import type { FamilyRef } from "./families";
import { TEXT_TOOLS } from "./tools.text";
import { UNIT_TOOLS } from "./tools.units";
import { CIPHER_TOOLS } from "./tools.ciphers";

export type CategoryId = "text" | "developer" | "calculators" | "converters" | "generators" | "image" | "pdf" | "ciphers";

export const CATEGORIES: { id: CategoryId; name: string; blurb: string; icon: string }[] = [
  { id: "text", name: "Text", blurb: "Clean up, count and reshape text.", icon: "Aa" },
  { id: "developer", name: "Developer", blurb: "Format, encode and inspect data.", icon: "{}" },
  { id: "calculators", name: "Calculators", blurb: "Money, health and everyday maths.", icon: "%" },
  { id: "converters", name: "Converters", blurb: "Units, colors, numbers and data formats.", icon: "<>" },
  { id: "generators", name: "Generators", blurb: "Passwords and QR codes.", icon: "+" },
  { id: "image", name: "Image", blurb: "Resize, compress and convert pictures.", icon: "Im" },
  { id: "pdf", name: "PDF", blurb: "Combine and create PDF files.", icon: "Pd" },
  { id: "ciphers", name: "Ciphers", blurb: "Encode, decode and break classic ciphers.", icon: "Cp" },
];

export interface Tool {
  slug: string;
  name: string;
  category: CategoryId;
  desc: string;
  icon: string;
  keywords: string[];
  tag?: "New" | "Popular";
  family?: FamilyRef;
  content?: { intro: string; formula?: string; example?: string; faq?: [string, string][] };
}

const t = (slug: string, name: string, category: CategoryId, icon: string, desc: string, keywords: string[] = []): Tool => ({
  slug, name, category, icon, desc, keywords,
});

const ALL: Tool[] = [
  ...TEXT_TOOLS,
  ...UNIT_TOOLS,
  ...CIPHER_TOOLS,
  t("word-counter", "Word Counter", "text", "Wc", "Count words, characters, sentences and paragraphs, and see the reading time.", ["character count", "letters", "reading time"]),
  t("case-converter", "Case Converter", "text", "Aa", "Switch text between upper case, lower case, title case, camelCase, snake_case and kebab-case.", ["uppercase", "lowercase", "capitalize"]),
  t("remove-duplicate-lines", "Remove Duplicate Lines", "text", "x2", "Delete repeated lines from a list and keep the first of each.", ["dedupe", "unique", "duplicates"]),
  t("sort-lines", "Sort Lines", "text", "A-Z", "Sort lines alphabetically, numerically or by length, or reverse their order.", ["alphabetical", "order", "reverse"]),
  t("find-replace", "Find and Replace", "text", "ab", "Find and replace text in bulk, with optional regular expressions.", ["substitute", "regex", "search"]),
  t("slug-generator", "Slug Generator", "text", "-", "Turn titles into clean, URL-friendly slugs.", ["url", "permalink", "seo"]),
  t("lorem-ipsum", "Lorem Ipsum Generator", "text", "Li", "Generate placeholder paragraphs, sentences or words.", ["dummy text", "placeholder", "filler"]),
  t("json-formatter", "JSON Formatter", "developer", "{}", "Format, minify and validate JSON, with clear error messages.", ["beautify", "pretty print", "validator", "minify"]),
  t("base64", "Base64 Encode and Decode", "developer", "64", "Encode text to Base64 or decode it back, with full Unicode support.", ["encode", "decode", "utf-8"]),
  t("url-encoder", "URL Encoder and Decoder", "developer", "%", "Encode or decode URLs and query string values.", ["percent encoding", "query string", "uri"]),
  t("hash-generator", "Hash Generator", "developer", "#", "Create SHA-1, SHA-256, SHA-384 and SHA-512 hashes of any text.", ["sha256", "sha1", "checksum", "digest"]),
  t("uuid-generator", "UUID Generator", "developer", "ID", "Generate random version 4 UUIDs in bulk.", ["guid", "unique id", "random id"]),
  t("timestamp-converter", "Timestamp Converter", "developer", "Ts", "Convert Unix timestamps to dates and dates back to timestamps.", ["unix", "epoch", "date", "time"]),
  t("jwt-decoder", "JWT Decoder", "developer", "Jw", "Read the header and payload of a JSON Web Token without sending it anywhere.", ["token", "json web token", "auth"]),
  t("regex-tester", "Regex Tester", "developer", ".*", "Test regular expressions against text and see every match and group.", ["regular expression", "pattern", "match"]),
  t("percentage-calculator", "Percentage Calculator", "calculators", "%", "Work out a percentage of a number, what percent one number is of another, and percentage change.", ["percent", "increase", "decrease", "discount"]),
  t("age-calculator", "Age Calculator", "calculators", "Ag", "Find an exact age in years, months and days, and the days until the next birthday.", ["birthday", "date of birth", "dob"]),
  t("bmi-calculator", "BMI Calculator", "calculators", "Bm", "Calculate body mass index in metric or imperial units.", ["body mass index", "weight", "height", "health"]),
  t("emi-calculator", "EMI Calculator", "calculators", "EM", "Estimate the monthly instalment, total interest and total cost of a loan.", ["loan", "mortgage", "interest", "instalment"]),
  t("sip-calculator", "SIP Calculator", "calculators", "SIP", "Project the future value of a monthly SIP investment.", ["mutual fund", "investment", "returns", "savings"]),
  t("gst-calculator", "GST Calculator", "calculators", "GST", "Add GST to a price or remove it, with the CGST and SGST split.", ["tax", "vat", "cgst", "sgst", "invoice"]),
  t("unit-converter", "Unit Converter", "converters", "Un", "Convert length, weight, volume, area, speed and temperature.", ["metric", "imperial", "kg", "miles", "celsius"]),
  t("color-converter", "Color Converter", "converters", "Cl", "Convert colors between HEX, RGB and HSL and pick one visually.", ["hex", "rgb", "hsl", "picker"]),
  t("number-base-converter", "Number Base Converter", "converters", "0x", "Convert numbers between binary, octal, decimal, hexadecimal and other bases.", ["binary", "hex", "octal", "decimal"]),
  t("csv-json-converter", "CSV and JSON Converter", "converters", "[ ]", "Convert CSV to JSON or JSON to CSV.", ["spreadsheet", "table", "excel"]),
  t("password-generator", "Password Generator", "generators", "***", "Create strong random passwords with the character types you choose.", ["random", "secure", "strong"]),
  t("qr-code-generator", "QR Code Generator", "generators", "QR", "Make a QR code for a link or text and download it as PNG or SVG.", ["barcode", "link", "url", "scan"]),
  t("image-resizer", "Image Resizer", "image", "Rs", "Change an image's width and height, or scale it by a percentage.", ["resize", "dimensions", "scale", "photo", "jpg", "png"]),
  t("image-compressor", "Image Compressor", "image", "Cp", "Make JPG and WebP images smaller by lowering quality.", ["reduce size", "shrink", "optimize", "photo"]),
  t("image-converter", "Image Converter", "image", "Cv", "Convert images between PNG, JPG and WebP.", ["jpg to png", "png to jpg", "webp", "format"]),
  t("merge-pdf", "Merge PDF", "pdf", "Mg", "Combine several PDF files into one, in the order you choose.", ["combine", "join", "document"]),
  t("images-to-pdf", "Images to PDF", "pdf", "Im", "Put JPG or PNG images into a single PDF.", ["jpg to pdf", "png to pdf", "photos"]),
];

// Small label shown on a card. These are placeholders: change the list (or use "New") once you have real traffic data.
const POPULAR = new Set([
  "word-counter", "json-formatter", "password-generator", "qr-code-generator",
  "merge-pdf", "image-compressor", "emi-calculator", "unit-converter",
]);
export const TOOLS: Tool[] = ALL.map((x) => (POPULAR.has(x.slug) ? { ...x, tag: "Popular" as const } : x));

export const getTool = (slug: string) => TOOLS.find((x) => x.slug === slug);

/** Every search word must appear somewhere in the tool's name, description, category or keywords. */
export function searchTools(query: string, list: Tool[] = TOOLS): Tool[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return list;
  return list
    .filter((x) => {
      const hay = `${x.name} ${x.desc} ${x.category} ${x.keywords.join(" ")}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    })
    .sort((a, b) => {
      const an = words.every((w) => a.name.toLowerCase().includes(w)) ? 0 : 1;
      const bn = words.every((w) => b.name.toLowerCase().includes(w)) ? 0 : 1;
      return an - bn;
    });
}
'''

w("src/lib/tools.ts", TOOLS)
print("rewrote tools.ts")

p = Path("src/app/[slug]/page.tsx")
s = p.read_text(encoding="utf-8").replace("\r\n", "\n")
if "tool.content" in s:
    print("page.tsx: already patched")
else:
    m = re.search(r'\n([ \t]*)</section>\n[ \t]*<p className="privacy-note">', s)
    if m:
        i = m.group(1)
        block = (
            "\n" + i + "</section>\n"
            + i + "{tool.content && (\n"
            + i + '  <section className="tool-copy">\n'
            + i + "    <p>{tool.content.intro}</p>\n"
            + i + "    {tool.content.formula && <p><code>{tool.content.formula}</code></p>}\n"
            + i + '    {tool.content.example && <p className="muted">{tool.content.example}</p>}\n'
            + i + "    {tool.content.faq?.map(([q, a]) => (\n"
            + i + "      <details key={q}><summary>{q}</summary><p>{a}</p></details>\n"
            + i + "    ))}\n"
            + i + "  </section>\n"
            + i + ")}\n"
            + i + '<p className="privacy-note">'
        )
        s = s[: m.start()] + block + s[m.end():]
        p.write_text(s, encoding="utf-8", newline="")
        print("page.tsx: patched")
    else:
        print("page.tsx: anchor missing, skipped (still compiles)")

files = [
    "src/lib/families.ts", "src/lib/units.ts", "src/lib/tools.text.ts",
    "src/lib/tools.units.ts", "src/lib/tools.ciphers.ts",
    "src/components/families/index.ts",
    "src/components/tools/families/TextTransform.tsx",
    "src/components/tools/families/CipherFamily.tsx",
    "src/components/tools/families/UnitConvert.tsx",
    "src/lib/tools.ts", "src/components/ToolRenderer.tsx",
    "src/components/tools/ToolRenderer.tsx", "src/app/[slug]/page.tsx",
]
with zipfile.ZipFile("family-tools.zip", "w", zipfile.ZIP_DEFLATED) as z:
    for f in files:
        z.write(f, f)
print("family-tools.zip written")