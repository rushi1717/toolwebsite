import type { FamilyRef } from "./families";
import { TEXT_TOOLS } from "./tools.text";
import { UNIT_TOOLS } from "./tools.units";
import { CIPHER_TOOLS } from "./tools.ciphers";
import { GENERATOR_TOOLS } from "./tools.generators";
import { BASE_TOOLS } from "./tools.bases";
import { IMAGE_TOOLS } from "./tools.images";
import { STAT_TOOLS } from "./tools.stats";
import { ENCODING_TOOLS } from "./tools.encoding";
import { HASH_TOOLS } from "./tools.hash";
import { MATH_TOOLS } from "./tools.math";
import { DATE_TOOLS } from "./tools.dates";
import { URL_TOOLS } from "./tools.url";
import { DATA_TOOLS } from "./tools.data";
import { CSS_TOOLS } from "./tools.css";
import { COLOR_TOOLS } from "./tools.color";
import { BUSINESS_TOOLS } from "./tools.business";
import { META_TOOLS } from "./tools.meta";
import { SECURITY_TOOLS } from "./tools.security";
import { SOCIAL_TOOLS } from "./tools.social";
import { STUDY_TOOLS } from "./tools.study";
import { KITCHEN_TOOLS } from "./tools.kitchen";
import { GAME_TOOLS } from "./tools.game";
import { CAREER_TOOLS } from "./tools.career";
import { FILE_TOOLS } from "./tools.files";
import { PDF_TOOLS } from "./tools.pdf";
import { PDFWM_TOOLS } from "./tools.pdfwm";
import { GEMINI_TOOLS } from "./tools.gemini";
import { PDFEDIT_TOOLS } from "./tools.pdfedit";
import { SEO_OVERRIDES } from "./seo";
import { withAutoSeo } from "./seo-auto";

export type CategoryId =
  | "text"
  | "calculators"
  | "converters"
  | "generators"
  | "image"
  | "pdf"
  | "ciphers"
  | "data"
  | "design"
  | "files"
  | "security"
  | "business"
  | "social"
  | "seo"
  | "cooking"
  | "study"
  | "gaming"
  | "career" | "watermark"
  | "dev"
  | "student";

export const CATEGORIES: {
  id: CategoryId;
  name: string;
  blurb: string;
  icon: string;
}[] = [
  {
    id: "student",
    name: "Student",
    blurb: "Attendance, grades, fees and upload prep.",
    icon: "S",
  },
  {
    id: "text",
    name: "Text",
    blurb: "Clean up, count and reshape text.",
    icon: "Aa",
  },
  {
    id: "dev",
    name: "Developer",
    blurb: "Format, encode and inspect data.",
    icon: "{}",
  },
  {
    id: "calculators",
    name: "Calculators",
    blurb: "Money, health and everyday maths.",
    icon: "%",
  },
  {
    id: "converters",
    name: "Converters",
    blurb: "Units, colors, numbers and data formats.",
    icon: "<>",
  },
  {
    id: "generators",
    name: "Generators",
    blurb: "Passwords and QR codes.",
    icon: "+",
  },
  {
    id: "image",
    name: "Image",
    blurb: "Resize, compress and convert pictures.",
    icon: "Im",
  },
  {
    id: "pdf",
    name: "PDF",
    blurb: "Combine and create PDF files.",
    icon: "Pd",
  },
  {
    id: "ciphers",
    name: "Ciphers",
    blurb: "Encode, decode and break classic ciphers.",
    icon: "Cp",
  },
  {
    id: "data",
    name: "Data",
    blurb: "Format, validate and convert JSON, CSV and YAML.",
    icon: "[]",
  },
  {
    id: "design",
    name: "Design",
    blurb: "CSS, colour and SVG helpers.",
    icon: "Ds",
  },
  {
    id: "files",
    name: "Files",
    blurb: "Hash and inspect local files.",
    icon: "Fl",
  },
  {
    id: "security",
    name: "Security",
    blurb: "Crypto, redaction and secrets.",
    icon: "Se",
  },
  {
    id: "business",
    name: "Business",
    blurb: "Margins, marketing and pricing maths.",
    icon: "Bz",
  },
  {
    id: "social",
    name: "Social",
    blurb: "Captions, limits and thread tools.",
    icon: "So",
  },
  {
    id: "seo",
    name: "SEO",
    blurb: "Meta tags, schema and crawler rules.",
    icon: "Seo",
  },
  {
    id: "career",
    name: "Career",
    blurb: "Resume and cover letter audits.",
    icon: "Ca",
  },
  {
    id: "cooking",
    name: "Cooking",
    blurb: "Recipe scaling and kitchen conversions.",
    icon: "Ck",
  },
  {
    id: "study",
    name: "Study",
    blurb: "Grades, GPA and score maths.",
    icon: "St",
  },
  {
    id: "gaming",
    name: "Gaming",
    blurb: "Dice, loot and table helpers.",
    icon: "Gm",
  },
  {
    id: "watermark",
    name: "Watermark Remover",
    blurb: "Strip corner badges, stamps and PDF watermarks.",
    icon: "Wm",
  },
];

export interface ToolContent {
  intro: string;
  /** Short numbered "How to use" steps. */
  steps?: string[];
  formula?: string;
  example?: string | { input: string; output: string; note?: string };
  useCases?: string[];
  limits?: string[];
  privacy?: string;
  faq?: [string, string][];
}

export interface Tool {
  slug: string;
  name: string;
  category: CategoryId;
  desc: string;
  icon: string;
  keywords: string[];
  tag?: "New" | "Popular";
  family?: FamilyRef;
  content?: ToolContent;
  /** SEO: <title> without the site suffix. Keep it under ~50 characters. Falls back to "<name> – Free Online Tool". */
  seoTitle?: string;
  /** SEO: meta description, 120-160 characters. Falls back to `desc`. */
  metaDesc?: string;
  /** SEO: on-page <h1>. Falls back to `name`. */
  h1?: string;
}

const t = (
  slug: string,
  name: string,
  category: CategoryId,
  icon: string,
  desc: string,
  keywords: string[] = [],
): Tool => ({
  slug,
  name,
  category,
  icon,
  desc,
  keywords,
});

import { DEV_TOOLS } from "./tools.dev";

import { STUDENT_CALC_TOOLS } from "./tools.studentcalc";
import { STUDENT_DOCS_TOOLS } from "./tools.studentdocs";

const ALL: Tool[] = [
  ...STUDENT_CALC_TOOLS,
  ...STUDENT_DOCS_TOOLS,
  ...DEV_TOOLS,
  ...PDFEDIT_TOOLS,
  ...PDFWM_TOOLS,
  ...GEMINI_TOOLS,
  ...TEXT_TOOLS,
  ...UNIT_TOOLS,
  ...CIPHER_TOOLS,
  ...GENERATOR_TOOLS,
  ...BASE_TOOLS,
  ...IMAGE_TOOLS,
  ...STAT_TOOLS,
  ...ENCODING_TOOLS,
  ...HASH_TOOLS,
  ...MATH_TOOLS,
  ...DATE_TOOLS,
  ...URL_TOOLS,
  ...DATA_TOOLS,
  ...CSS_TOOLS,
  ...COLOR_TOOLS,
  ...BUSINESS_TOOLS,
  ...META_TOOLS,
  ...SECURITY_TOOLS,
  ...SOCIAL_TOOLS,
  ...STUDY_TOOLS,
  ...KITCHEN_TOOLS,
  ...GAME_TOOLS,
  ...CAREER_TOOLS,
  ...FILE_TOOLS,
  ...PDF_TOOLS,
  t(
    "word-counter",
    "Word Counter",
    "text",
    "Wc",
    "Count words, characters, sentences and paragraphs, and see the reading time.",
    ["character count", "letters", "reading time"],
  ),
  t(
    "case-converter",
    "Case Converter",
    "text",
    "Aa",
    "Switch text between upper case, lower case, title case, camelCase, snake_case and kebab-case.",
    ["uppercase", "lowercase", "capitalize"],
  ),
  t(
    "remove-duplicate-lines",
    "Remove Duplicate Lines",
    "text",
    "x2",
    "Delete repeated lines from a list and keep the first of each.",
    ["dedupe", "unique", "duplicates"],
  ),
  t(
    "sort-lines",
    "Sort Lines",
    "text",
    "A-Z",
    "Sort lines alphabetically, numerically or by length, or reverse their order.",
    ["alphabetical", "order", "reverse"],
  ),
  t(
    "find-replace",
    "Find and Replace",
    "text",
    "ab",
    "Find and replace text in bulk, with optional regular expressions.",
    ["substitute", "regex", "search"],
  ),
  t(
    "slug-generator",
    "Slug Generator",
    "text",
    "-",
    "Turn titles into clean, URL-friendly slugs.",
    ["url", "permalink", "seo"],
  ),
  t(
    "lorem-ipsum",
    "Lorem Ipsum Generator",
    "text",
    "Li",
    "Generate placeholder paragraphs, sentences or words.",
    ["dummy text", "placeholder", "filler"],
  ),
  t(
    "json-formatter",
    "JSON Formatter",
    "dev",
    "{}",
    "Format, minify and validate JSON, with clear error messages.",
    ["beautify", "pretty print", "validator", "minify"],
  ),
  t(
    "base64",
    "Base64 Encode and Decode",
    "dev",
    "64",
    "Encode text to Base64 or decode it back, with full Unicode support.",
    ["encode", "decode", "utf-8"],
  ),
  t(
    "url-encoder",
    "URL Encoder and Decoder",
    "dev",
    "%",
    "Encode or decode URLs and query string values.",
    ["percent encoding", "query string", "uri"],
  ),
  t(
    "hash-generator",
    "Hash Generator",
    "dev",
    "#",
    "Create SHA-1, SHA-256, SHA-384 and SHA-512 hashes of any text.",
    ["sha256", "sha1", "checksum", "digest"],
  ),
  t(
    "uuid-generator",
    "UUID Generator",
    "dev",
    "ID",
    "Generate random version 4 UUIDs in bulk.",
    ["guid", "unique id", "random id"],
  ),
  t(
    "timestamp-converter",
    "Timestamp Converter",
    "dev",
    "Ts",
    "Convert Unix timestamps to dates and dates back to timestamps.",
    ["unix", "epoch", "date", "time"],
  ),
  t(
    "jwt-decoder",
    "JWT Decoder",
    "dev",
    "Jw",
    "Read the header and payload of a JSON Web Token without sending it anywhere.",
    ["token", "json web token", "auth"],
  ),
  t(
    "regex-tester",
    "Regex Tester",
    "dev",
    ".*",
    "Test regular expressions against text and see every match and group.",
    ["regular expression", "pattern", "match"],
  ),
  t(
    "percentage-calculator",
    "Percentage Calculator",
    "calculators",
    "%",
    "Work out a percentage of a number, what percent one number is of another, and percentage change.",
    ["percent", "increase", "decrease", "discount"],
  ),
  t(
    "age-calculator",
    "Age Calculator",
    "calculators",
    "Ag",
    "Find an exact age in years, months and days, and the days until the next birthday.",
    ["birthday", "date of birth", "dob"],
  ),
  t(
    "bmi-calculator",
    "BMI Calculator",
    "calculators",
    "Bm",
    "Calculate body mass index in metric or imperial units.",
    ["body mass index", "weight", "height", "health"],
  ),
  t(
    "emi-calculator",
    "EMI Calculator",
    "calculators",
    "EM",
    "Estimate the monthly instalment, total interest and total cost of a loan.",
    ["loan", "mortgage", "interest", "instalment"],
  ),
  t(
    "sip-calculator",
    "SIP Calculator",
    "calculators",
    "SIP",
    "Project the future value of a monthly SIP investment.",
    ["mutual fund", "investment", "returns", "savings"],
  ),
  t(
    "gst-calculator",
    "GST Calculator",
    "calculators",
    "GST",
    "Add GST to a price or remove it, with the CGST and SGST split.",
    ["tax", "vat", "cgst", "sgst", "invoice"],
  ),
  t(
    "unit-converter",
    "Unit Converter",
    "converters",
    "Un",
    "Convert length, weight, volume, area, speed and temperature.",
    ["metric", "imperial", "kg", "miles", "celsius"],
  ),
  t(
    "color-converter",
    "Color Converter",
    "converters",
    "Cl",
    "Convert colors between HEX, RGB and HSL and pick one visually.",
    ["hex", "rgb", "hsl", "picker"],
  ),
  t(
    "number-base-converter",
    "Number Base Converter",
    "converters",
    "0x",
    "Convert numbers between binary, octal, decimal, hexadecimal and other bases.",
    ["binary", "hex", "octal", "decimal"],
  ),
  t(
    "csv-json-converter",
    "CSV and JSON Converter",
    "converters",
    "[ ]",
    "Convert CSV to JSON or JSON to CSV.",
    ["spreadsheet", "table", "excel"],
  ),
  t(
    "password-generator",
    "Password Generator",
    "generators",
    "***",
    "Create strong random passwords with the character types you choose.",
    ["random", "secure", "strong"],
  ),
  t(
    "qr-code-generator",
    "QR Code Generator",
    "generators",
    "QR",
    "Make a QR code for a link or text and download it as PNG or SVG.",
    ["barcode", "link", "url", "scan"],
  ),
  t(
    "image-resizer",
    "Image Resizer",
    "image",
    "Rs",
    "Change an image's width and height, or scale it by a percentage.",
    ["resize", "dimensions", "scale", "photo", "jpg", "png"],
  ),
  t(
    "image-compressor",
    "Image Compressor",
    "image",
    "Cp",
    "Make JPG and WebP images smaller by lowering quality.",
    ["reduce size", "shrink", "optimize", "photo"],
  ),
  t(
    "image-converter",
    "Image Converter",
    "image",
    "Cv",
    "Convert images between PNG, JPG and WebP.",
    ["jpg to png", "png to jpg", "webp", "format"],
  ),
  t(
    "merge-pdf",
    "Merge PDF",
    "pdf",
    "Mg",
    "Combine several PDF files into one, in the order you choose.",
    ["combine", "join", "document"],
  ),
  t(
    "images-to-pdf",
    "Images to PDF",
    "pdf",
    "Im",
    "Put JPG or PNG images into a single PDF.",
    ["jpg to pdf", "png to pdf", "photos"],
  ),
];

// Fail the build if two tools share a slug.
{
  const seen = new Set<string>();
  for (const tool of ALL) {
    if (seen.has(tool.slug))
      throw new Error(`Duplicate tool slug: ${tool.slug}`);
    seen.add(tool.slug);
  }
}

// Small label shown on a card. These are placeholders: change the list (or use "New") once you have real traffic data.
const POPULAR = new Set([
  "word-counter",
  "json-formatter",
  "password-generator",
  "qr-code-generator",
  "merge-pdf",
  "image-compressor",
  "emi-calculator",
  "unit-converter",
]);
export const TOOLS: Tool[] = ALL.map((x) => {
  const withTag = POPULAR.has(x.slug) ? { ...x, tag: "Popular" as const } : x;
  const seo = SEO_OVERRIDES[x.slug];
  return withAutoSeo(seo ? { ...withTag, ...seo } : withTag);
});

// Build-time SEO guards: a typo in seo.ts should fail loudly, not silently do nothing.
{
  const slugs = new Set(ALL.map((x) => x.slug));
  for (const slug of Object.keys(SEO_OVERRIDES)) {
    if (!slugs.has(slug)) throw new Error(`seo.ts has an entry for an unknown tool: ${slug}`);
  }
  for (const x of TOOLS) {
    if (x.seoTitle && x.seoTitle.length > 52) console.warn(`[seo] title may be cut off in Google (${x.seoTitle.length} chars): ${x.slug}`);
    if (x.metaDesc && (x.metaDesc.length < 70 || x.metaDesc.length > 165)) console.warn(`[seo] meta description is ${x.metaDesc.length} chars (aim for 120-160): ${x.slug}`);
  }
}

export const getTool = (slug: string) => TOOLS.find((x) => x.slug === slug);

/** Every search word must appear somewhere in the tool's name, description, category or keywords. */
export function searchTools(query: string, list: Tool[] = TOOLS): Tool[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return list;
  return list
    .filter((x) => {
      const hay =
        `${x.name} ${x.desc} ${x.category} ${(x.keywords ?? []).join(" ")}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    })
    .sort((a, b) => {
      const an = words.every((w) => a.name.toLowerCase().includes(w)) ? 0 : 1;
      const bn = words.every((w) => b.name.toLowerCase().includes(w)) ? 0 : 1;
      return an - bn;
    });
}
