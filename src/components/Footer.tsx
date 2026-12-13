import Link from "next/link";
import { CATEGORIES, getTool } from "@/lib/tools";
import { INFO_PAGES, SITE_NAME } from "@/lib/site";

const POPULAR_CATEGORIES = ["image", "pdf", "watermark", "converters", "dev"];
const POPULAR_TOOLS = ["image-crop-center", "image-scale", "merge-pdf", "json-formatter", "word-counter"];
const GITHUB_URL = "https://github.com/rushi1717/toolwebsite";

const categoryLinks = POPULAR_CATEGORIES.map((id) => CATEGORIES.find((c) => c.id === id)).filter(
  (c): c is (typeof CATEGORIES)[number] => Boolean(c),
);
const toolLinks = POPULAR_TOOLS.map((slug) => getTool(slug)).filter((t): t is NonNullable<ReturnType<typeof getTool>> => Boolean(t));

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="foot-grid">
        <div className="foot-brand">
          <Link href="/" className="foot-logo">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M14.7 6.3a4 4 0 0 0-5.4 5.1L3.5 17.2a1.8 1.8 0 0 0 2.6 2.6l5.8-5.8a4 4 0 0 0 5.1-5.4l-2.4 2.4-2.1-.5-.5-2.1 2.4-2.3Z" />
            </svg>
            {SITE_NAME}
          </Link>
          <p>Free browser-based utilities. 100% local processing, zero server uploads.</p>
          <span className="foot-pill">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="4.5" y="10.5" width="15" height="9.5" rx="2" />
              <path d="M8 10.5V8a4 4 0 018 0v2.5" />
            </svg>
            100% Client-Side • Zero Uploads
          </span>
          <div className="foot-social">
            <a href={GITHUB_URL} aria-label="GitHub">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 2.2a9.8 9.8 0 00-3.1 19.1c.5.1.7-.2.7-.5v-1.7c-2.7.6-3.3-1.3-3.3-1.3-.4-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.3-2.2-.2-4.5-1.1-4.5-4.9 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.6 0 0 .8-.3 2.7 1a9.3 9.3 0 014.9 0c1.9-1.3 2.7-1 2.7-1 .5 1.3.2 2.3.1 2.6.6.7 1 1.6 1 2.7 0 3.8-2.3 4.7-4.5 4.9.4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5A9.8 9.8 0 0012 2.2z" />
              </svg>
            </a>
          </div>
        </div>

        <nav className="foot-col" aria-label="Popular categories">
          <h2>Popular Categories</h2>
          <ul>
            {categoryLinks.map((c) => (
              <li key={c.id}>
                <Link href={`/category/${c.id}`}>{c.name === "Developer" ? "Developer Tools" : c.name === "Converters" || c.name === "Watermark Remover" ? c.name : `${c.name} Tools`}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="foot-col" aria-label="Popular tools">
          <h2>Popular Tools</h2>
          <ul>
            {toolLinks.map((t) => (
              <li key={t.slug}>
                <Link href={`/${t.slug}`}>{t.name}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="foot-col" aria-label="Resources and legal">
          <h2>Resources &amp; Legal</h2>
          <ul>
            {INFO_PAGES.map((p) => (
              <li key={p.href}>
                <Link href={p.href}>{p.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="foot-bottom">
        <p>
          © {new Date().getFullYear()} {SITE_NAME}. All processing happens locally in your browser.
        </p>
      </div>
    </footer>
  );
}
