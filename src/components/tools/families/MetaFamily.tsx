"use client";

import { useMemo, useState } from "react";
import { CopyBtn, Field, Output } from "../ui";

export type MetaOpId =
  | "meta-tags" | "og-tags" | "twitter-card" | "jsonld-article" | "jsonld-product"
  | "jsonld-faq" | "jsonld-breadcrumb" | "robots-txt" | "sitemap-xml" | "canonical"
  | "hreflang" | "security-headers" | "csp";

export type MetaFamilyConfig = { op: MetaOpId };

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] as string);

export function MetaFamily({ config }: { config: MetaFamilyConfig }) {
  const [title, setTitle] = useState("Page title");
  const [desc, setDesc] = useState("A short description of the page.");
  const [url, setUrl] = useState("https://example.com/page");
  const [extra, setExtra] = useState("");

  const out = useMemo(() => {
    const t = esc(title);
    const d = esc(desc);
    const u = esc(url);
    switch (config.op) {
      case "meta-tags": return `<title>${t}</title>\n<meta name="description" content="${d}" />\n<link rel="canonical" href="${u}" />\n<meta name="robots" content="index, follow" />`;
      case "og-tags": return `<meta property="og:type" content="website" />\n<meta property="og:title" content="${t}" />\n<meta property="og:description" content="${d}" />\n<meta property="og:url" content="${u}" />\n<meta property="og:image" content="${u}/og.png" />`;
      case "twitter-card": return `<meta name="twitter:card" content="summary_large_image" />\n<meta name="twitter:title" content="${t}" />\n<meta name="twitter:description" content="${d}" />\n<meta name="twitter:image" content="${u}/og.png" />`;
      case "jsonld-article": return JSON.stringify({ "@context": "https://schema.org", "@type": "Article", headline: title, description: desc, url }, null, 2);
      case "jsonld-product": return JSON.stringify({ "@context": "https://schema.org", "@type": "Product", name: title, description: desc, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } }, null, 2);
      case "jsonld-faq": return JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: [{ "@type": "Question", name: title, acceptedAnswer: { "@type": "Answer", text: desc } }] }, null, 2);
      case "jsonld-breadcrumb": return JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: title, item: url }] }, null, 2);
      case "robots-txt": return `User-agent: *\nAllow: /\n\nUser-agent: GPTBot\nAllow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nSitemap: ${url}/sitemap.xml`;
      case "sitemap-xml": return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${u}</loc>\n    <changefreq>weekly</changefreq>\n  </url>\n</urlset>`;
      case "canonical": return `<link rel="canonical" href="${u}" />`;
      case "hreflang": return `<link rel="alternate" hreflang="en" href="${u}" />\n<link rel="alternate" hreflang="x-default" href="${u}" />`;
      case "security-headers": return `Strict-Transport-Security: max-age=31536000; includeSubDomains\nX-Content-Type-Options: nosniff\nReferrer-Policy: strict-origin-when-cross-origin\nX-Frame-Options: SAMEORIGIN\nPermissions-Policy: camera=(), microphone=(), geolocation=()`;
      case "csp": return `Content-Security-Policy: default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'`;
      default: return "";
    }
  }, [title, desc, url, config.op]);

  const needsFields = !["robots-txt", "security-headers", "csp", "sitemap-xml"].includes(config.op);

  return (
    <div className="stack">
      {needsFields && (
        <>
          <Field label="Title"><input value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
          <Field label="Description"><textarea rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} /></Field>
          <Field label="URL"><input value={url} onChange={(e) => setUrl(e.target.value)} /></Field>
        </>
      )}
      {!needsFields && config.op === "sitemap-xml" && (
        <Field label="Site URL"><input value={url} onChange={(e) => setUrl(e.target.value)} /></Field>
      )}
      <div className="row"><CopyBtn text={out} /></div>
      <Output value={out} rows={12} mono label="Output" />
      {extra === "" && null}
    </div>
  );
}
