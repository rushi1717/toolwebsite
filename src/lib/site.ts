// Change the name here and it updates everywhere (header, titles, footer).
export const SITE_NAME = "Toolbox";
export const TAGLINE = "Free online tools that run on your device";

// Homepage search copy (title is used as-is, without the " | Site name" suffix).
export const HOME_TITLE = `${SITE_NAME}: free PDF, image and student tools, no upload`;
export const HOME_DESC =
  "Free online tools that run in your browser: merge and compress PDFs, resize images, CGPA, EMI and salary calculators and more. No signup, nothing uploaded.";
export const HOME_H1 = "Free online tools for PDFs, images, students and developers";

// Set NEXT_PUBLIC_SITE_URL to your real domain (for example https://yourdomain.com) before building for production.
// Without it, canonicals, the sitemap and structured data would point to the wrong site, so the build stops instead.
const rawUrl = process.env.NEXT_PUBLIC_SITE_URL;
if (!rawUrl && process.env.NODE_ENV === "production") {
  throw new Error("NEXT_PUBLIC_SITE_URL is not set. Set it to your live domain, e.g. https://yourdomain.com, then build again.");
}
export const SITE_URL = (rawUrl ?? "http://localhost:3000").replace(/\/$/, "");

// Contact address shown on the Contact, Privacy and Terms pages.
// Set NEXT_PUBLIC_CONTACT_EMAIL in .env.production to your real inbox; otherwise it falls back to hello@<your domain>.
export const CONTACT_EMAIL =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? `hello@${new URL(SITE_URL).hostname}`;

// Info pages: used by the footer and the sitemap. Add a page here and it shows up in both.
export const INFO_PAGES = [
  { href: "/docs", label: "Docs" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms" },
  { href: "/disclaimer", label: "Disclaimer" },
] as const;

export const LAST_UPDATED = "December 13, 2026";
