import type { Tool, ToolContent, CategoryId } from "./tools";

/**
 * Fills in search-facing copy (title, meta description, on-page "About" text, steps, FAQ)
 * for every tool that has no hand-written entry in seo.ts.
 *
 * Hand-written entries in seo.ts always win. This is the floor, not the ceiling:
 * the tools people search for most should get their own copy in seo.ts.
 */

const sentence = (s: string) => {
  const t = s.trim();
  return /[.!?]$/.test(t) ? t : `${t}.`;
};

const list = (items: string[]) =>
  items.length <= 1
    ? items.join("")
    : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

type Flavor = {
  /** Words after the colon in <title>. Keep short, title is cut off near 50 characters. */
  titleTail: string;
  /** Closing line of the meta description. */
  metaTail: string;
  steps: string[];
  useCase: string;
  limit?: string;
  faqKind: "file" | "calc" | "generic";
};

const FILE_STEPS = [
  "Choose your file, or drag it onto the tool.",
  "Adjust the options shown, if there are any.",
  "Check the preview, then download the result.",
];

const FLAVORS: Partial<Record<CategoryId, Flavor>> = {
  pdf: {
    titleTail: "Free, No Upload",
    metaTail: "Free, with no signup, and your file never leaves your browser.",
    steps: FILE_STEPS,
    useCase: "Preparing documents for exam forms, job portals and email attachments.",
    limit: "Large files depend on your device's memory, because the work happens in your browser.",
    faqKind: "file",
  },
  image: {
    titleTail: "Free, No Upload",
    metaTail: "Free, with no signup, and your image never leaves your browser.",
    steps: FILE_STEPS,
    useCase: "Getting a photo into the size or format an upload form asks for.",
    limit: "Very large images can be slow on older phones, because the work happens on your device.",
    faqKind: "file",
  },
  watermark: {
    titleTail: "Free, No Upload",
    metaTail: "Runs in your browser, so your file is not uploaded.",
    steps: FILE_STEPS,
    useCase: "Cleaning up your own documents and images before sharing them.",
    limit: "Only use this on files you own or have permission to edit.",
    faqKind: "file",
  },
  files: {
    titleTail: "Free, Runs Locally",
    metaTail: "Runs in your browser, so your file is not uploaded.",
    steps: FILE_STEPS,
    useCase: "Checking a downloaded file against the checksum the publisher lists.",
    faqKind: "file",
  },
  calculators: {
    titleTail: "Free Calculator",
    metaTail: "Free, instant, and it runs in your browser.",
    steps: [
      "Enter your numbers in the fields.",
      "The result updates as you type.",
      "Change a value to compare scenarios.",
    ],
    useCase: "Comparing options before you commit to a loan, plan or purchase.",
    limit: "Results are estimates for planning. Confirm official figures with your bank, employer or institution.",
    faqKind: "calc",
  },
  student: {
    titleTail: "Free Student Calculator",
    metaTail: "Free, instant, and nothing you enter leaves your browser.",
    steps: [
      "Enter your marks, grades or credits.",
      "Read the result as soon as it appears.",
      "Change a value to see how your result moves.",
    ],
    useCase: "Checking your result before a form, application or counselling session.",
    limit: "Universities and boards use different rules. Use the multiplier or scale your institution specifies.",
    faqKind: "calc",
  },
  study: {
    titleTail: "Free Study Tool",
    metaTail: "Free, instant, and nothing you enter leaves your browser.",
    steps: [
      "Enter your scores or credits.",
      "Read the result as soon as it appears.",
      "Change a value to see how your result moves.",
    ],
    useCase: "Tracking progress towards a grade or target.",
    faqKind: "calc",
  },
  business: {
    titleTail: "Free Business Calculator",
    metaTail: "Free, instant, and it runs in your browser.",
    steps: [
      "Enter your figures in the fields.",
      "Read the result as soon as it appears.",
      "Adjust a value to test another scenario.",
    ],
    useCase: "Sanity-checking pricing and margins before you send a quote.",
    limit: "Results are estimates. Check tax and accounting treatment with a professional.",
    faqKind: "calc",
  },
  converters: {
    titleTail: "Free Online Converter",
    metaTail: "Free, instant, and it runs in your browser.",
    steps: [
      "Enter or paste your value.",
      "The converted result updates as you type.",
      "Copy the result.",
    ],
    useCase: "Converting a value quickly without searching for a formula.",
    faqKind: "generic",
  },
  text: {
    titleTail: "Free Online Text Tool",
    metaTail: "Free, instant, and your text stays in your browser.",
    steps: [
      "Paste or type your text.",
      "Choose any options shown.",
      "Copy the result.",
    ],
    useCase: "Cleaning up copy before you paste it into a document, post or form.",
    faqKind: "generic",
  },
  dev: {
    titleTail: "Free Developer Tool",
    metaTail: "Runs locally in your browser, so nothing you paste is sent to a server.",
    steps: [
      "Paste your input.",
      "Choose any options shown.",
      "Copy the output.",
    ],
    useCase: "Debugging and formatting data without sending it to a third-party server.",
    limit: "Very large inputs can slow the tab, because everything runs in your browser.",
    faqKind: "generic",
  },
  data: {
    titleTail: "Free Data Tool",
    metaTail: "Runs locally in your browser, so your data is not uploaded.",
    steps: [
      "Paste your data.",
      "Choose the output format or options.",
      "Copy or download the result.",
    ],
    useCase: "Reshaping data between formats for scripts, spreadsheets and APIs.",
    limit: "Invalid input is reported as an error rather than repaired.",
    faqKind: "generic",
  },
  generators: {
    titleTail: "Free Online Generator",
    metaTail: "Free, and it runs in your browser.",
    steps: [
      "Choose the options you want.",
      "Generate a result.",
      "Copy it, or generate again for a new one.",
    ],
    useCase: "Creating test data, placeholders and one-off values on demand.",
    faqKind: "generic",
  },
  security: {
    titleTail: "Free, Runs Locally",
    metaTail: "Runs in your browser, so what you enter is not sent to a server.",
    steps: [
      "Enter or paste your input.",
      "Choose any options shown.",
      "Copy the result.",
    ],
    useCase: "Handling sensitive values without sending them to a third-party site.",
    faqKind: "generic",
  },
  ciphers: {
    titleTail: "Free Online Cipher Tool",
    metaTail: "Free, instant, and it runs in your browser.",
    steps: [
      "Paste your message.",
      "Set the key or shift if the cipher uses one.",
      "Choose encode or decode, then copy the result.",
    ],
    useCase: "Puzzles, escape rooms, geocaching and learning how classic ciphers work.",
    limit: "Classic ciphers are for puzzles and learning. They are not secure encryption.",
    faqKind: "generic",
  },
  design: {
    titleTail: "Free Design Tool",
    metaTail: "Free, instant, and it runs in your browser.",
    steps: [
      "Adjust the controls or paste your value.",
      "Watch the preview update.",
      "Copy the code or download the result.",
    ],
    useCase: "Getting production-ready CSS, colour and SVG values quickly.",
    faqKind: "generic",
  },
  seo: {
    titleTail: "Free SEO Tool",
    metaTail: "Free, and it runs in your browser.",
    steps: [
      "Fill in your page details or paste your input.",
      "Review the generated output.",
      "Copy it into your site.",
    ],
    useCase: "Preparing meta tags, schema and crawler rules before you publish.",
    limit: "Always test the output with the search engine's own validation tools after you publish.",
    faqKind: "generic",
  },
  social: {
    titleTail: "Free Social Media Tool",
    metaTail: "Free, and your text stays in your browser.",
    steps: [
      "Paste or type your text.",
      "Check it against the limit or format shown.",
      "Copy the result.",
    ],
    useCase: "Fitting posts and bios to platform limits before you publish.",
    limit: "Platforms change their limits from time to time. Check the platform's current rules.",
    faqKind: "generic",
  },
  career: {
    titleTail: "Free Career Tool",
    metaTail: "Free, and what you paste stays in your browser.",
    steps: [
      "Paste your text.",
      "Read the checks and suggestions.",
      "Edit your document and run it again.",
    ],
    useCase: "Tightening a resume or cover letter before you apply.",
    faqKind: "generic",
  },
  cooking: {
    titleTail: "Free Kitchen Tool",
    metaTail: "Free, instant, and it runs in your browser.",
    steps: [
      "Enter your amounts or servings.",
      "Read the scaled or converted result.",
      "Adjust and check again.",
    ],
    useCase: "Scaling a recipe or converting a measure while you cook.",
    faqKind: "calc",
  },
  gaming: {
    titleTail: "Free Gaming Tool",
    metaTail: "Free, instant, and it runs in your browser.",
    steps: [
      "Choose your options.",
      "Roll or generate.",
      "Repeat as often as you like.",
    ],
    useCase: "Running tabletop and board games without carrying dice or tables.",
    faqKind: "generic",
  },
};

const FALLBACK: Flavor = {
  titleTail: "Free Online Tool",
  metaTail: "Free, instant, and it runs in your browser.",
  steps: ["Enter your input.", "Choose any options shown.", "Copy or download the result."],
  useCase: "Getting a quick result without installing software.",
  faqKind: "generic",
};

/** Keep a string within `max` characters by dropping whole trailing parts. */
function fitParts(parts: string[], min: number, max: number) {
  const out: string[] = [];
  for (const p of parts) {
    const next = [...out, p].join(" ");
    if (next.length <= max) out.push(p);
  }
  const joined = out.join(" ");
  return joined.length >= min ? joined : undefined;
}

function autoTitle(tool: Tool, f: Flavor) {
  const options = [
    `${tool.name}: ${f.titleTail}`,
    `${tool.name}: Free Online`,
    `${tool.name}, Free`,
    tool.name,
  ];
  return options.find((o) => o.length <= 50) ?? tool.name;
}

function autoMeta(tool: Tool, f: Flavor) {
  const kws = (tool.keywords ?? []).filter((k) => k.toLowerCase() !== tool.name.toLowerCase()).slice(0, 3);
  const parts = [
    sentence(tool.desc),
    kws.length ? `Handy for ${list(kws)}.` : "",
    `Use the ${tool.name} online.`,
    f.metaTail,
  ].filter(Boolean);

  return fitParts(parts, 100, 160) ?? parts.join(" ").slice(0, 160);
}

function autoContent(tool: Tool, f: Flavor): ToolContent {
  const kws = (tool.keywords ?? []).filter((k) => k.toLowerCase() !== tool.name.toLowerCase());
  const main = kws[0];
  const second = kws[1];

  const intro =
    `${tool.name} is a free tool that runs in your browser. ${sentence(tool.desc)}` +
    (kws.length ? ` People use it when they search for ${list(kws.slice(0, 4))}.` : "") +
    " There is nothing to install and no account to create.";

  const useCases = [
    main ? `Getting a quick answer for ${main} without installing anything.` : undefined,
    f.useCase,
    second ? `Double-checking ${second} before you rely on it.` : undefined,
  ].filter((x): x is string => Boolean(x));

  const thirdFaq: [string, string] =
    f.faqKind === "file"
      ? [
          `Is there a file size limit for ${tool.name}?`,
          "This site sets no fixed limit. Because your device does the work, very large files can be slow or run out of memory.",
        ]
      : f.faqKind === "calc"
        ? [
            "How accurate is the result?",
            "It applies the standard formula to the numbers you enter. Treat it as an estimate and confirm official figures with your institution or provider.",
          ]
        : [
            `What is the ${tool.name} used for?`,
            `${sentence(tool.desc)}${main ? ` It is often used for ${main}.` : ""}`,
          ];

  return {
    intro,
    steps: f.steps,
    useCases,
    limits: f.limit ? [f.limit] : undefined,
    faq: [
      [
        `Is the ${tool.name} free to use?`,
        "Yes. It is free, needs no account, and has no usage limit.",
      ],
      [
        `Is my data uploaded when I use the ${tool.name}?`,
        "No. Everything runs in your browser on your own device, so what you enter or select is not sent to a server.",
      ],
      thirdFaq,
    ],
  };
}

/** Hand-written fields on the tool always win; only missing ones are filled. */
export function withAutoSeo(tool: Tool): Tool {
  const f = FLAVORS[tool.category] ?? FALLBACK;
  const content = tool.content ?? autoContent(tool, f);
  return {
    ...tool,
    seoTitle: tool.seoTitle ?? autoTitle(tool, f),
    metaDesc: tool.metaDesc ?? autoMeta(tool, f),
    content,
  };
}
