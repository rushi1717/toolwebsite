
export const SITE_NAME = "Toolbox";
export const TAGLINE = "Free online tools that run on your device";

export const HOME_TITLE = `${SITE_NAME}: free PDF, image and student tools, no upload`;

export const HOME_DESC =
  "Free online tools that run in your browser: merge and compress PDFs, resize images, CGPA, EMI and salary calculators and more. No signup, nothing uploaded.";

export const HOME_H1 =
  "Free online tools for PDFs, images, students and developers";

// Temporary URL until you purchase a domain.
const rawUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

function getSiteUrl(value?: string) {
  const candidate = value || "http://localhost:3000";

  try {
    const url = new URL(candidate);

    if (url.protocol !== "http:" && url.protocol !== "https:") {
      throw new Error("Invalid site URL protocol");
    }

    return url.origin;
  } catch {
    throw new Error(
      `Invalid NEXT_PUBLIC_SITE_URL: "${candidate}". Use a complete URL such as https://example.com`
    );
  }
}

export const SITE_URL = getSiteUrl(rawUrl);

export const CONTACT_EMAIL =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL ??
  `hello@${new URL(SITE_URL).hostname}`;

export const INFO_PAGES = [
  { href: "/docs", label: "Docs" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms" },
  { href: "/disclaimer", label: "Disclaimer" },
] as const;

export const LAST_UPDATED = "December 13, 2026";
