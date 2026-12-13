import type { Tool } from "./tools";

/**
 * Central place for search-facing copy.
 *
 * - seoTitle : the <title> text WITHOUT the " | Site name" suffix. Aim for 50 characters or fewer.
 * - metaDesc : the meta description. Aim for 120-160 characters. Say what it does and why it is safe/free.
 * - h1       : the visible page heading. Use the phrase people actually search for.
 *
 * Tools without an entry fall back to "<name> – Free Online Tool" and the tool's own `desc`.
 * A slug that does not exist makes the build fail (see the guard in tools.ts).
 */
type Seo = Partial<Pick<Tool, "seoTitle" | "metaDesc" | "h1" | "content">>;

export const SEO_OVERRIDES: Record<string, Seo> = {
  // ───────── Student: grades, attendance, money ─────────
  "cgpa-to-percentage": {
    seoTitle: "CGPA to Percentage Calculator, 9.5 Multiplier",
    metaDesc:
      "Convert CGPA to percentage with the 9.5, 10 or 9 multiplier your university uses. Free, instant, and nothing you enter leaves your browser.",
    h1: "CGPA to Percentage Calculator",
  },
  "percentage-to-cgpa": {
    seoTitle: "Percentage to CGPA Calculator",
    metaDesc:
      "Convert a percentage back to CGPA using the multiplier your university or board specifies. Free, instant, and runs in your browser.",
    h1: "Percentage to CGPA Calculator",
  },
  "cbse-cgpa": {
    seoTitle: "CBSE CGPA to Percentage Calculator (9.5 Rule)",
    metaDesc:
      "Convert your CBSE CGPA to percentage using the board's 9.5 multiplier. Enter your CGPA and get the result instantly. Free, no signup.",
    h1: "CBSE CGPA to Percentage Calculator",
  },
  "sgpa-calc": {
    seoTitle: "SGPA Calculator: Credit-Weighted, Free",
    metaDesc:
      "Calculate your SGPA from subject credits and grade points with the standard credit-weighted formula. Free, instant, runs in your browser.",
    h1: "SGPA Calculator",
  },
  "marks-to-grade": {
    seoTitle: "Marks to Grade Calculator, 10-Point Scale",
    metaDesc:
      "Turn your percentage into a letter grade on the 10-point O, A+, A, B+ scale and see how far you are from the next band. Free and instant.",
    h1: "Marks to Grade Calculator",
  },
  "marks-needed": {
    seoTitle: "Marks Needed Calculator for Your Target",
    metaDesc:
      "Find the average your remaining papers must score to reach a target percentage or grade, and see if the target is still possible. Free.",
    h1: "Marks Needed to Reach Your Target",
  },
  "internal-aggregate": {
    seoTitle: "Internal + External Marks Calculator",
    metaDesc:
      "Combine internal and external marks into one aggregate percentage using your university's weightage split, such as 30:70. Free and instant.",
    h1: "Internal and External Marks Calculator",
  },
  "attendance-plan": {
    seoTitle: "Attendance Calculator: How Many Classes Can I Miss?",
    metaDesc:
      "Find out how many classes you can still miss, or must attend, to stay above 75% or your college's required attendance. Free and instant.",
    h1: "Attendance Percentage Calculator",
  },
  "ctc-to-inhand": {
    seoTitle: "CTC to In-Hand Salary Calculator (India)",
    metaDesc:
      "Estimate your monthly in-hand salary from CTC under the new or old tax regime, with EPF and professional tax. A free estimate that runs in your browser.",
    h1: "CTC to In-Hand Salary Calculator",
  },
  "rupees-in-words": {
    seoTitle: "Rupees in Words Converter (Lakh and Crore)",
    metaDesc:
      "Write any amount in words using Indian numbering (lakh, crore) for cheques, demand drafts and forms. Free, instant, and runs in your browser.",
    h1: "Rupees in Words Converter",
  },
  "education-loan-emi": {
    seoTitle: "Education Loan EMI Calculator with Moratorium",
    metaDesc:
      "Calculate education loan EMI and total interest, including interest that builds up during the moratorium period. Free, runs in your browser.",
    h1: "Education Loan EMI Calculator",
  },

  // ───────── Calculators ─────────
  "emi-calculator": {
    seoTitle: "EMI Calculator: Monthly Loan Instalment",
    metaDesc:
      "Work out the monthly EMI, total interest and total cost of a loan from the amount, rate and tenure. Free, instant, and runs in your browser.",
    h1: "EMI Calculator",
  },
  "sip-calculator": {
    seoTitle: "SIP Calculator: Mutual Fund Returns",
    metaDesc:
      "Estimate the future value of a monthly SIP from your amount, expected return and years. A free projection, not a guarantee of returns.",
    h1: "SIP Calculator",
  },
  "gst-calculator": {
    seoTitle: "GST Calculator: Add or Remove GST",
    metaDesc:
      "Add GST to a price or remove it from a GST-inclusive amount, with the CGST and SGST split shown. Free, instant, runs in your browser.",
    h1: "GST Calculator",
  },

  // ───────── Files: compress, merge, convert ─────────
  "image-compress-portal": {
    seoTitle: "Compress Image to 20 KB, 50 KB or 100 KB",
    metaDesc:
      "Compress a photo to a target size like 20 KB, 50 KB or 100 KB for exam forms and upload portals. Runs in your browser, so nothing is uploaded.",
    h1: "Compress Image to a Specific Size (KB)",
  },
  "pdf-compress": {
    seoTitle: "Compress PDF to 200 KB or Any Size",
    metaDesc:
      "Shrink a PDF below a size limit like 200 KB for upload portals. Pages are re-rendered as images, so text may stop being selectable. No upload.",
    h1: "Compress PDF to a Specific Size",
  },
  "image-compressor": {
    seoTitle: "Image Compressor: Reduce JPG and WebP Size",
    metaDesc:
      "Make JPG and WebP images smaller by lowering quality, right in your browser. No upload, no signup and no watermark.",
    h1: "Image Compressor",
  },
  "image-resizer": {
    seoTitle: "Image Resizer: Resize by Pixels or Percent",
    metaDesc:
      "Change an image's width and height in pixels, or scale it by a percentage. Free, runs in your browser, and nothing is uploaded.",
    h1: "Image Resizer",
  },
  "merge-pdf": {
    seoTitle: "Merge PDF Online: Free, No Upload",
    metaDesc:
      "Combine several PDF files into one, in the order you choose. Your files stay on your device, so nothing is uploaded. Free, with no watermark.",
    h1: "Merge PDF",
  },
  "images-to-pdf": {
    seoTitle: "JPG to PDF: Combine Images into One PDF",
    metaDesc:
      "Turn JPG or PNG images into a single PDF, in the order you choose. Runs in your browser, so nothing is uploaded. Free, no signup.",
    h1: "JPG and PNG Images to PDF",
  },
  "signature-transparent": {
    seoTitle: "Make Signature Background Transparent",
    metaDesc:
      "Remove the white background from a photo of your signature and download a transparent PNG for forms and documents. Runs in your browser.",
    h1: "Signature Background Remover",
  },
  "strip-metadata": {
    seoTitle: "Remove PDF Metadata: Author, Title, Producer",
    metaDesc:
      "Clear the author, title, subject, keywords and producer from a PDF before you upload or share it. Runs in your browser, nothing is uploaded.",
    h1: "Remove PDF Metadata",
  },

  // ───────── Developer (merged pages keep the best keyword) ─────────
  "json-formatter": {
    seoTitle: "JSON Formatter and Validator, Free Online",
    metaDesc:
      "Format, minify and validate JSON with 2-space, 4-space or tab indentation and clear error messages. Runs locally, so nothing is uploaded.",
    h1: "JSON Formatter and Validator",
    // Content carried over from the removed "JSON Pretty Printer" page.
    content: {
      intro:
        "Paste JSON to re-indent it with 2 spaces, 4 spaces or tabs, or collapse it to a single line for a payload. Formatting only changes whitespace, so a dense API response becomes readable without altering a single value or key order.",
      useCases: [
        "Reading a minified response from a log or the browser network tab.",
        "Normalising a config file before a diff so changes are easy to review.",
        "Stripping whitespace from a fixture before committing it.",
      ],
      limits: [
        "Invalid JSON is reported as an error rather than repaired, so fix the fault it points to first.",
        "Very large documents can slow the tab, because everything runs in the browser.",
      ],
      privacy: "Parsing and reprinting happen in the page. API responses and tokens never reach a server.",
      example: {
        input: '{"user":{"id":7,"role":"admin"}}',
        output: "a 4-line indented block with the same keys",
        note: "Values and order are untouched; only whitespace changes.",
      },
      faq: [
        ["Does it change my data?", "No. Only whitespace is changed, never keys, values or their order."],
        ["Can it fix invalid JSON?", "No. It shows the error so you can correct it, then formats the result."],
        ["Which indent is standard?", "Two spaces is common in most codebases, and four spaces or tabs in many config files."],
      ],
    },
  },
  "uuid-generator": {
    seoTitle: "UUID v4 Generator: Bulk, Free Online",
    metaDesc:
      "Generate random version 4 UUIDs in bulk, right in your browser. Copy them with one click. Free, with no signup and nothing sent to a server.",
    h1: "UUID v4 Generator",
  },
};

/** Category pages. `h1` and `seoTitle` fall back to "<name> tools". */
export const CATEGORY_SEO: Record<string, { seoTitle: string; metaDesc: string; h1: string; lede?: string }> = {
  student: {
    seoTitle: "Free Student Tools: CGPA, Attendance, Forms",
    metaDesc:
      "CGPA and SGPA calculators, attendance planner, marks tools, and PDF and image tools for exam forms and portals. Free, and your files never leave your browser.",
    h1: "Student tools for grades, fees and exam forms",
  },
  pdf: {
    seoTitle: "Free PDF Tools: Merge, Split, Edit, No Upload",
    metaDesc:
      "Merge, split, rotate, crop and edit PDF files in your browser. Nothing is uploaded, there is no signup and no watermark.",
    h1: "PDF tools that run in your browser",
  },
  image: {
    seoTitle: "Free Image Tools: Resize, Compress, Convert",
    metaDesc:
      "Resize, compress, crop, rotate and convert images in your browser. Nothing is uploaded, with no signup and no watermark.",
    h1: "Image Tools That Run Directly in Your Browser",
  },
  calculators: {
    seoTitle: "Free Online Calculators: EMI, SIP, GST, BMI",
    metaDesc:
      "EMI, SIP, GST, BMI, percentage and age calculators. Free, instant, and they run in your browser.",
    h1: "Online calculators",
  },
  text: {
    seoTitle: "Free Text Tools: Count, Clean and Convert",
    metaDesc:
      "Count words, change case, sort and dedupe lines, and find and replace text. Free tools that run in your browser.",
    h1: "Text tools",
  },
  dev: {
    seoTitle: "Free Developer Tools: JSON, JWT, Regex, UUID",
    metaDesc:
      "Format JSON, decode JWTs, test regex, generate UUIDs and hashes. Free developer tools that run locally in your browser.",
    h1: "Developer tools",
  },
  converters: {
    seoTitle: "Free Converters: Units, Colors, Numbers, Data",
    metaDesc:
      "Convert units, colors, number bases and data formats instantly. Free converters that run in your browser.",
    h1: "Converters",
  },
  generators: {
    seoTitle: "Free Generators: Password, QR Code, UUID",
    metaDesc:
      "Generate secure passwords, QR codes, UUIDs and random IDs in your browser. Nothing is stored or sent to a server.",
    h1: "Generators",
  },
  watermark: {
    seoTitle: "Watermark Remover Tools for PDFs and Images",
    metaDesc:
      "Remove corner badges, stamps and watermarks from PDFs and images in your browser. Nothing is uploaded.",
    h1: "Watermark remover tools",
  },
  ciphers: {
    seoTitle: "Free Cipher Tools: Caesar, Vigenere, ROT13",
    metaDesc:
      "Encode and decode classic ciphers such as Caesar, Vigenere, Atbash and ROT13. Free, instant, and they run in your browser.",
    h1: "Cipher tools",
  },
  data: {
    seoTitle: "Free Data Tools: JSON, CSV, YAML, XML",
    metaDesc:
      "Format, validate and convert JSON, CSV, YAML, XML and TOML. Free data tools that run locally in your browser.",
    h1: "Data tools",
  },
  design: {
    seoTitle: "Free CSS, Color and SVG Design Tools",
    metaDesc:
      "Generate CSS gradients, shadows and color palettes, and tidy SVG, with a live preview. Free design tools that run in your browser.",
    h1: "Design tools",
  },
  files: {
    seoTitle: "Free File Tools: Hash and Inspect Files",
    metaDesc:
      "Check file hashes and inspect files locally. Nothing is uploaded, because everything runs in your browser.",
    h1: "File tools",
  },
  security: {
    seoTitle: "Free Security Tools That Run Locally",
    metaDesc:
      "Hash, encrypt, redact and generate secrets without sending anything to a server. Free tools that run in your browser.",
    h1: "Security tools",
  },
  business: {
    seoTitle: "Free Business Calculators: Margin, Markup, ROI",
    metaDesc:
      "Work out margin, markup, discounts and pricing maths in seconds. Free business calculators that run in your browser.",
    h1: "Business calculators",
  },
  social: {
    seoTitle: "Free Social Media Tools: Limits, Captions, Hashtags",
    metaDesc:
      "Check character limits, format captions and hashtags, and split long posts into threads. Free, and your text stays in your browser.",
    h1: "Social media tools",
  },
  seo: {
    seoTitle: "Free SEO Tools: Meta Tags, Schema, Robots.txt",
    metaDesc:
      "Generate meta tags, structured data and robots.txt rules, and preview how a page may look in search. Free and runs in your browser.",
    h1: "SEO tools",
  },
  cooking: {
    seoTitle: "Free Cooking Tools: Recipe Scaler, Conversions",
    metaDesc:
      "Scale recipes and convert cups, grams, ounces and oven temperatures. Free kitchen tools that run in your browser.",
    h1: "Cooking and kitchen tools",
  },
  study: {
    seoTitle: "Free Study Tools: GPA and Grade Calculators",
    metaDesc:
      "Calculate GPA, weighted grades and the score you need on your next exam. Free study tools that run in your browser.",
    h1: "Study tools",
  },
  gaming: {
    seoTitle: "Free Gaming Tools: Dice Roller, Loot, Tables",
    metaDesc:
      "Roll dice, generate loot and names, and run tabletop game helpers. Free gaming tools that run in your browser.",
    h1: "Gaming tools",
  },
  career: {
    seoTitle: "Free Career Tools: Resume and Cover Letter Check",
    metaDesc:
      "Audit your resume and cover letter for length, keywords and weak phrases. Free, and what you paste stays in your browser.",
    h1: "Career tools",
  },
};
