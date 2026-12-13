/**
 * Category page extras: intro lines, filter tabs and the small "feature" badges under the heading.
 * Only put a badge here if it is true for every tool in that category.
 */
export type ToolGroup = { id: string; label: string; slugs: string[] };

/** Two-line intro under the category heading. `tagline` is shown on its own line below `lede`. */
export const CATEGORY_INTRO: Record<string, { lede: string; tagline: string }> = {
  student: {
    lede: "Free, browser-based student tools. 100% private, no uploads, no sign-up required.",
    tagline: "Calculate grades, plan attendance and prepare exam form files instantly.",
  },
  text: {
    lede: "Free, browser-based text tools. 100% private, nothing leaves your browser, no sign-up required.",
    tagline: "Clean up, count, convert and reshape any text instantly.",
  },
  dev: {
    lede: "Free, browser-based developer tools. 100% private, run locally, no sign-up required.",
    tagline: "Format, convert, hash and debug your data instantly.",
  },
  calculators: {
    lede: "Free, browser-based online calculators. 100% private, no sign-up required.",
    tagline: "Work out maths, dates, loans and health numbers instantly.",
  },
  converters: {
    lede: "Free, browser-based converters. 100% private, no sign-up required.",
    tagline: "Convert units, number bases, colors and data formats instantly.",
  },
  generators: {
    lede: "Free, browser-based generators. 100% private, nothing is stored or sent to a server.",
    tagline: "Create passwords, QR codes, random numbers and more instantly.",
  },
  image: {
    lede: "Free, client-side image editing tools. 100% private, zero server uploads, no sign-up required.",
    tagline: "Resize, convert, crop, and transform photos instantly.",
  },
  pdf: {
    lede: "Free, client-side PDF tools. 100% private, zero server uploads, no sign-up required.",
    tagline: "Merge, split, rotate, edit and watermark PDF files instantly.",
  },
  ciphers: {
    lede: "Free, browser-based cipher and encoding tools. 100% private, no sign-up required.",
    tagline: "Encode, decode and translate classic ciphers and text encodings instantly.",
  },
  data: {
    lede: "Free, browser-based data tools. 100% private, nothing leaves your browser, no sign-up required.",
    tagline: "Format, flatten and convert JSON, CSV, YAML and SQL instantly.",
  },
  design: {
    lede: "Free, browser-based CSS and color tools. 100% private, no sign-up required.",
    tagline: "Build gradients, shadows and palettes, and copy the code instantly.",
  },
  files: {
    lede: "Free, client-side file tools. 100% private, files never leave your device, no size limits.",
    tagline: "Hash and verify any local file instantly.",
  },
  security: {
    lede: "Free, client-side security tools. 100% private, nothing is sent to a server.",
    tagline: "Encrypt text, redact sensitive data and generate secrets instantly.",
  },
  business: {
    lede: "Free, browser-based business calculators. 100% private, no sign-up required.",
    tagline: "Work out margins, ad metrics, pricing and pay instantly.",
  },
  social: {
    lede: "Free, browser-based social media tools. 100% private, no sign-up required.",
    tagline: "Check character limits and format captions, hashtags and threads instantly.",
  },
  seo: {
    lede: "Free, browser-based SEO tools. 100% private, no sign-up required.",
    tagline: "Generate meta tags, structured data and crawler rules instantly.",
  },
  career: {
    lede: "Free, browser-based career tools. 100% private, your resume never leaves your browser.",
    tagline: "Audit resumes, match keywords and check cover letters instantly.",
  },
  cooking: {
    lede: "Free, browser-based kitchen tools. 100% private, no sign-up required.",
    tagline: "Scale recipes and convert cups, grams and oven temperatures instantly.",
  },
  study: {
    lede: "Free, browser-based study tools. 100% private, no sign-up required.",
    tagline: "Calculate GPA, weighted grades and the score you need instantly.",
  },
  gaming: {
    lede: "Free, browser-based tabletop gaming tools. 100% private, no sign-up required.",
    tagline: "Roll dice, generate loot and track initiative instantly.",
  },
  watermark: {
    lede: "Free, client-side watermark remover tools. 100% private, zero server uploads, no sign-up required.",
    tagline: "Strip corner badges, stamps and PDF watermarks instantly.",
  },
};

/** Filter tabs. "All" and "Popular" are added automatically. A category with no entry shows no tabs. */
export const CATEGORY_GROUPS: Record<string, ToolGroup[]> = {
  student: [
    {
      id: "grades",
      label: "Grades & CGPA",
      slugs: [
        "attendance-plan", "internal-aggregate", "sgpa-calc", "cgpa-to-percentage",
        "percentage-to-cgpa", "marks-to-grade", "revaluation-impact", "marks-needed",
        "cbse-cgpa", "backlog-tracker",
      ],
    },
    {
      id: "money",
      label: "Fees & Money",
      slugs: [
        "education-loan-emi", "ctc-to-inhand", "hostel-vs-pg", "bill-split",
        "rupees-in-words", "stipend-check", "mess-budget",
      ],
    },
    {
      id: "ids",
      label: "ID Validators",
      slugs: [
        "aadhaar-mask", "pan-validate", "ifsc-validate", "upi-validate",
      ],
    },
    {
      id: "files",
      label: "Exam Form Files",
      slugs: [
        "pdf-compress", "image-compress-portal", "strip-metadata", "signature-transparent",
      ],
    },
  ],
  text: [
    {
      id: "case",
      label: "Case",
      slugs: [
        "uppercase-converter", "lowercase-converter", "title-case-converter", "sentence-case-converter",
        "alternating-case", "inverse-case", "case-converter",
      ],
    },
    {
      id: "sort",
      label: "Sort & Reverse",
      slugs: [
        "reverse-text", "reverse-word-order", "sort-lines-az", "sort-lines-za",
        "sort-characters", "reverse-line-order", "shuffle-lines", "sort-lines",
      ],
    },
    {
      id: "clean",
      label: "Clean & Strip",
      slugs: [
        "remove-duplicate-words", "remove-duplicate-lines", "trim-lines", "remove-blank-lines",
        "collapse-spaces", "remove-all-spaces", "strip-punctuation", "strip-digits",
        "strip-accents", "strip-html-tags", "tabs-to-spaces", "whitespace-visualizer",
        "find-replace",
      ],
    },
    {
      id: "format",
      label: "Format & Build",
      slugs: [
        "text-wrapping", "add-prefix", "add-suffix", "join-lines",
        "number-lines", "bullet-list", "quote-lines", "indent-lines",
        "truncate-text", "escape-html", "unescape-html", "lines-to-csv",
        "csv-row-to-lines", "pad-with-zeros", "repeat-text", "slug-generator",
        "lorem-ipsum",
      ],
    },
    {
      id: "count",
      label: "Count & Analyze",
      slugs: [
        "word-counter", "character-counter", "character-counter-no-spaces", "sentence-counter",
        "paragraph-counter", "line-counter", "reading-time", "duplicate-word-finder",
      ],
    },
    {
      id: "extract",
      label: "Extract",
      slugs: [
        "extract-emails", "extract-urls", "extract-hashtags", "extract-mentions",
        "extract-numbers", "extract-phone-numbers",
      ],
    },
  ],
  dev: [
    {
      id: "format",
      label: "Format & Minify",
      slugs: [
        "json-formatter", "json-validate", "yaml-validator", "xml-pretty",
        "xml-minify", "sql-format", "sql-minify", "html-pretty",
        "html-minify", "css-pretty", "css-minify", "js-pretty",
        "js-minify",
      ],
    },
    {
      id: "convert",
      label: "Convert Formats",
      slugs: [
        "xml-to-json", "json-to-xml", "env-to-json", "json-to-env",
        "ini-to-json", "json-to-ini", "json-to-toml", "toml-to-json",
        "curl-to-fetch",
      ],
    },
    {
      id: "hash-ids",
      label: "Hashes & IDs",
      slugs: [
        "hash-generator", "sha1-hash", "sha256-hash", "sha384-hash",
        "sha512-hash", "hmac-generator", "crc32-checksum", "file-checksum",
        "uuid-generator", "uuid-v7", "ulid",
      ],
    },
    {
      id: "urls",
      label: "URLs & Encoding",
      slugs: [
        "url-parser", "url-cleaner", "query-string-parser", "query-string-builder",
        "utm-link-builder", "url-encoder", "base64",
      ],
    },
    {
      id: "debug",
      label: "Test & Lookup",
      slugs: [
        "regex-tester", "regex-replace", "regex-extract", "cron-describe",
        "http-status", "mime-type", "ua-parse", "text-diff",
        "jwt-decoder", "timestamp-converter",
      ],
    },
  ],
  calculators: [
    {
      id: "math",
      label: "Math",
      slugs: [
        "prime-checker", "prime-factorization", "gcd-lcm-calculator", "factorial-calculator",
        "exponent-calculator", "logarithm-calculator", "modulo-calculator", "quadratic-solver",
        "fraction-calculator", "average-calculator", "weighted-average", "ratio-calculator",
        "proportion-calculator", "percentage-calculator",
      ],
    },
    {
      id: "dates",
      label: "Date & Time",
      slugs: [
        "date-difference", "add-days-to-date", "week-number", "date-format-converter",
        "relative-time", "duration-calculator", "working-days-calculator", "age-calculator",
      ],
    },
    {
      id: "money-health",
      label: "Money & Health",
      slugs: [
        "emi-calculator", "sip-calculator", "gst-calculator", "bmi-calculator",
      ],
    },
  ],
  converters: [
    {
      id: "units",
      label: "Unit Converters",
      slugs: [
        "length-converter", "weight-converter", "volume-converter", "area-converter",
        "speed-converter", "temperature-converter", "pressure-converter", "energy-converter",
        "power-converter", "force-converter", "torque-converter", "angle-converter",
        "data-storage-converter", "frequency-converter", "cooking-volume-converter", "cooking-weight-converter",
        "typography-converter", "fuel-economy-converter", "unit-converter",
      ],
    },
    {
      id: "length-weight",
      label: "Length & Weight",
      slugs: [
        "centimeter-to-inch", "inch-to-centimeter", "meter-to-foot", "foot-to-meter",
        "kilometer-to-mile", "mile-to-kilometer", "millimeter-to-inch", "kilogram-to-pound",
        "pound-to-kilogram", "gram-to-ounce", "ounce-to-gram", "stone-to-kilogram",
        "tonne-to-kilogram",
      ],
    },
    {
      id: "volume-area",
      label: "Volume & Area",
      slugs: [
        "liter-to-gallon-us", "gallon-us-to-liter", "cup-us-to-milliliter", "tablespoon-us-to-milliliter",
        "teaspoon-us-to-milliliter", "square-meter-to-square-foot", "square-foot-to-square-meter", "acre-to-square-meter",
        "hectare-to-acre",
      ],
    },
    {
      id: "speed-temp",
      label: "Speed & Temperature",
      slugs: [
        "kilometer-hour-to-mile-hour", "mile-hour-to-kilometer-hour", "knot-to-kilometer-hour", "meter-second-to-kilometer-hour",
        "celsius-to-fahrenheit", "fahrenheit-to-celsius", "celsius-to-kelvin", "kelvin-to-celsius",
      ],
    },
    {
      id: "data-energy",
      label: "Data & Energy",
      slugs: [
        "megabyte-to-gigabyte", "gigabyte-to-megabyte", "mebibyte-to-megabyte", "terabyte-to-gigabyte",
        "bar-to-psi", "psi-to-bar", "atmosphere-to-psi", "kilocalorie-to-kilojoule",
        "kilojoule-to-kilocalorie", "kilowatt-to-horsepower-mechanical", "horsepower-mechanical-to-kilowatt",
      ],
    },
    {
      id: "angle-type",
      label: "Angle & Screen",
      slugs: [
        "degree-to-radian", "radian-to-degree", "pixel-to-point", "point-to-pixel",
        "centimeter-to-pixel",
      ],
    },
    {
      id: "bases",
      label: "Number Bases",
      slugs: [
        "number-base-converter", "any-base-converter", "binary-to-decimal", "decimal-to-binary",
        "hex-to-decimal", "decimal-to-hex", "octal-to-decimal", "decimal-to-octal",
        "hex-to-binary", "binary-to-hex", "decimal-to-base36", "base36-to-decimal",
        "binary-to-octal", "octal-to-binary", "hex-to-octal", "octal-to-hex",
      ],
    },
    {
      id: "color-data",
      label: "Color & Data",
      slugs: [
        "color-converter", "csv-json-converter",
      ],
    },
  ],
  generators: [
    {
      id: "passwords",
      label: "Passwords & PINs",
      slugs: [
        "strong-password-generator", "password-generator", "passphrase-generator", "pin-generator",
      ],
    },
    {
      id: "ids-codes",
      label: "IDs & Codes",
      slugs: [
        "qr-code-generator", "nano-id-generator", "random-hex-generator",
      ],
    },
    {
      id: "random",
      label: "Random & Games",
      slugs: [
        "random-number-generator", "dice-roller", "coin-flip", "playing-card-draw",
        "lottery-number-generator", "team-generator", "random-name-picker", "random-toolbox",
      ],
    },
  ],
  image: [
    {
      id: "resize-crop",
      label: "Resize & Crop",
      slugs: ["image-resizer", "image-scale", "image-crop-center", "image-pad", "image-compressor"],
    },
    {
      id: "filters-color",
      label: "Filters & Color",
      slugs: [
        "image-grayscale", "image-sepia", "image-invert", "image-brightness", "image-contrast",
        "image-saturate", "image-hue", "image-threshold", "image-posterize",
      ],
    },
    {
      id: "transform",
      label: "Transform",
      slugs: [
        "image-rotate", "image-flip-horizontal", "image-flip-vertical", "image-round-corners",
        "image-converter", "image-to-webp",
      ],
    },
    { id: "effects-blur", label: "Effects & Blur", slugs: ["image-blur", "image-pixelate"] },
  ],
  pdf: [
    {
      id: "edit",
      label: "Edit & Annotate",
      slugs: [
        "pdf-text-editor", "pdf-line-editor", "pdf-watermark", "pdf-page-numbers",
        "pdf-header-footer", "pdf-flatten", "pdf-remove-metadata",
      ],
    },
    {
      id: "pages",
      label: "Pages",
      slugs: [
        "pdf-rotate", "pdf-delete-pages", "pdf-extract-pages", "pdf-reverse-pages",
        "pdf-duplicate-pages",
      ],
    },
    {
      id: "split-merge",
      label: "Split & Merge",
      slugs: [
        "merge-pdf", "pdf-split-every", "pdf-split-ranges", "pdf-interleave",
        "images-to-pdf",
      ],
    },
    {
      id: "layout",
      label: "Layout & Inspect",
      slugs: [
        "pdf-n-up", "pdf-booklet", "pdf-crop", "pdf-resize",
        "pdf-margins", "pdf-inspector",
      ],
    },
  ],
  ciphers: [
    {
      id: "classic",
      label: "Classic Ciphers",
      slugs: [
        "rot13", "rot-n-cipher", "atbash-cipher", "a1z26-cipher",
        "vigenere-cipher", "rail-fence-cipher", "reverse-cipher", "morse-code",
        "cipher-toolbox",
      ],
    },
    {
      id: "encodings",
      label: "Text Encodings",
      slugs: [
        "base32-encoder", "base58-encoder", "binary-text", "hex-text",
        "text-to-hex", "text-to-binary", "text-to-octal", "ascii-code-converter",
      ],
    },
    {
      id: "unicode",
      label: "Unicode & HTML",
      slugs: [
        "unicode-escape", "code-point-converter", "html-entity-encoder", "unicode-inspector",
      ],
    },
  ],
  data: [
    {
      id: "json",
      label: "JSON Tools",
      slugs: [
        "json-minify", "json-sort-keys", "json-flatten", "json-unflatten",
        "json-escape", "json-unescape", "json-keys", "json-values",
        "json-stats", "json-to-typescript",
      ],
    },
    {
      id: "formats",
      label: "Convert Formats",
      slugs: [
        "json-to-csv", "csv-to-json", "json-to-yaml", "yaml-to-json",
        "json-to-sql", "csv-to-sql",
      ],
    },
    {
      id: "delimited",
      label: "CSV & Delimiters",
      slugs: [
        "csv-to-tsv", "tsv-to-csv", "csv-to-pipe", "pipe-to-csv",
        "csv-semicolon-to-comma", "json-to-csv-tab",
      ],
    },
  ],
  design: [
    {
      id: "effects",
      label: "CSS Effects",
      slugs: [
        "css-border-radius", "css-box-shadow", "css-text-shadow", "css-glassmorphism",
        "css-neumorphism", "css-blob-generator", "css-noise-generator", "css-blur",
        "css-outline",
      ],
    },
    {
      id: "gradients",
      label: "Gradients & Patterns",
      slugs: [
        "css-linear-gradient", "css-radial-gradient", "css-stripes", "css-dots",
        "css-checkerboard",
      ],
    },
    {
      id: "layout",
      label: "Layout & Motion",
      slugs: [
        "css-clamp-generator", "css-grid-generator", "css-aspect-ratio", "css-transition",
        "css-rotate", "css-scale", "css-scroll-snap",
      ],
    },
    {
      id: "color-convert",
      label: "Color Convert",
      slugs: [
        "hex-to-rgb", "rgb-to-hex", "hex-to-hsl", "hsl-to-hex",
        "hex-to-cmyk",
      ],
    },
    {
      id: "palettes",
      label: "Palettes & Contrast",
      slugs: [
        "color-shades", "color-tints", "color-tones", "complementary-color",
        "triadic-colors", "analogous-colors", "split-complementary", "monochrome-palette",
        "random-color", "tailwind-color-ramp", "color-mixer", "color-luminance",
        "color-contrast-ratio",
      ],
    },
  ],
  files: [
    {
      id: "sha-1-256",
      label: "SHA-1 & SHA-256",
      slugs: [
        "file-sha1", "file-sha256",
      ],
    },
    {
      id: "sha-384-512",
      label: "SHA-384 & SHA-512",
      slugs: [
        "file-sha384", "file-sha512",
      ],
    },
  ],
  security: [
    {
      id: "encrypt",
      label: "Encrypt & Decrypt",
      slugs: [
        "aes-encrypt-text", "aes-decrypt-text", "totp-code-generator",
      ],
    },
    {
      id: "redact",
      label: "Redact",
      slugs: [
        "redact-emails", "redact-phone-numbers", "redact-card-numbers",
      ],
    },
    {
      id: "secrets",
      label: "Secrets & Strength",
      slugs: [
        "password-strength", "entropy-calculator", "secret-hex-generator", "secret-base64-generator",
      ],
    },
  ],
  business: [
    {
      id: "pricing",
      label: "Profit & Pricing",
      slugs: [
        "profit-margin", "markup-calculator", "margin-from-price", "break-even-calculator",
        "roi-calculator", "discount-calculator", "vat-adder", "vat-remover",
        "commission-calculator",
      ],
    },
    {
      id: "marketing",
      label: "Marketing Metrics",
      slugs: [
        "roas-calculator", "ctr-calculator", "cpc-calculator", "cpm-calculator",
        "cpa-calculator", "conversion-rate", "cac-calculator", "ltv-calculator",
        "payback-period",
      ],
    },
    {
      id: "everyday",
      label: "Salary & Splits",
      slugs: [
        "salary-to-hourly", "hourly-to-salary", "tip-calculator", "split-bill-calculator",
      ],
    },
  ],
  social: [
    {
      id: "counters",
      label: "Character Counters",
      slugs: [
        "x-character-counter", "instagram-character-counter", "linkedin-character-counter", "sms-length-checker",
        "bio-length-checker", "meta-description-length",
      ],
    },
    {
      id: "formatters",
      label: "Formatters",
      slugs: [
        "caption-formatter", "hashtag-formatter", "thread-splitter", "line-break-formatter",
      ],
    },
  ],
  seo: [
    {
      id: "meta",
      label: "Meta & Social Tags",
      slugs: [
        "meta-tag-generator", "open-graph-generator", "twitter-card-generator", "canonical-tag-generator",
        "hreflang-generator",
      ],
    },
    {
      id: "schema",
      label: "Structured Data",
      slugs: [
        "jsonld-article", "jsonld-product", "jsonld-faq", "jsonld-breadcrumb",
      ],
    },
    {
      id: "crawl",
      label: "Crawling & Security",
      slugs: [
        "robots-txt-generator", "sitemap-generator", "security-headers", "csp-generator",
      ],
    },
  ],
  career: [
    {
      id: "resume",
      label: "Resume",
      slugs: [
        "ats-keyword-match", "resume-bullet-scorer", "cliche-finder",
      ],
    },
    {
      id: "cover-letter",
      label: "Cover Letter",
      slugs: [
        "pronoun-balance", "cover-letter-length",
      ],
    },
  ],
  cooking: [
    {
      id: "convert",
      label: "Scale & Convert",
      slugs: [
        "recipe-scaler", "cups-to-grams", "grams-to-cups", "oven-temperature",
        "baking-pan-converter", "serving-size",
      ],
    },
    {
      id: "ratios",
      label: "Ratios & Recipes",
      slugs: [
        "coffee-ratio", "brine-calculator", "dough-hydration",
      ],
    },
  ],
  study: [
    {
      id: "gpa",
      label: "GPA & Grades",
      slugs: [
        "gpa-calculator", "weighted-grade", "final-grade",
      ],
    },
    {
      id: "targets",
      label: "Targets & Scores",
      slugs: [
        "grade-needed", "score-to-grade", "curve-calculator",
      ],
    },
  ],
  gaming: [
    {
      id: "dice",
      label: "Dice",
      slugs: [
        "d4-roller", "d6-roller", "d8-roller", "d12-roller",
        "d20-roller", "d100-roller", "advantage-roller", "exploding-dice",
      ],
    },
    {
      id: "gm",
      label: "Game Master",
      slugs: [
        "initiative-tracker", "loot-generator", "fantasy-name-generator", "xp-to-level",
      ],
    },
  ],
  watermark: [
    {
      id: "pdf",
      label: "PDF Watermarks",
      slugs: [
        "pdf-watermark-analysis", "pdf-remove-watermark-annotation", "pdf-hide-watermark-layers", "pdf-whiteout",
        "pdf-cover-watermark-corner",
      ],
    },
    {
      id: "ai",
      label: "AI Image Badges",
      slugs: [
        "gemini-watermark-remover", "bing-image-creator-watermark-remover", "meta-ai-watermark-remover", "adobe-firefly-watermark-remover",
        "ideogram-watermark-remover", "leonardo-ai-watermark-remover", "freepik-ai-watermark-remover", "playground-ai-watermark-remover",
        "dalle-watermark-remover",
      ],
    },
    {
      id: "corner",
      label: "Corner Badges",
      slugs: [
        "ai-image-watermark-remover", "top-right-badge-remover", "top-left-badge-remover",
      ],
    },
  ],
};

/** Badges after the automatic "<n> Free Tools". */
export const CATEGORY_BADGES: Record<string, string[]> = {
  image: ["100% Private & Local", "No File Size Limits"],
};

export const DEFAULT_BADGES = ["Runs in your browser", "No signup needed"];
