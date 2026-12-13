import type { Tool } from "./tools";
import type { MetaFamilyConfig } from "@/components/tools/families/MetaFamily";

const mt = (slug: string, name: string, icon: string, desc: string, keywords: string[], config: MetaFamilyConfig): Tool => ({ slug, name, category: "seo", icon, desc, keywords, family: { type: "meta", config } });

export const META_TOOLS: Tool[] = [
  mt("meta-tag-generator", "Meta Tag Generator", "Mg", "Title, description and canonical tags.", ["meta tags"], { op: "meta-tags" }),
  mt("open-graph-generator", "Open Graph Tag Generator", "Og", "Open Graph tags for link previews.", ["open graph"], { op: "og-tags" }),
  mt("twitter-card-generator", "Twitter Card Generator", "Tc", "Twitter card meta tags.", ["twitter card"], { op: "twitter-card" }),
  mt("jsonld-article", "Article JSON-LD", "Ja", "Article structured data.", ["json-ld article"], { op: "jsonld-article" }),
  mt("jsonld-product", "Product JSON-LD", "Jp", "Product structured data.", ["product schema"], { op: "jsonld-product" }),
  mt("jsonld-faq", "FAQ JSON-LD", "Jf", "FAQPage structured data.", ["faq schema"], { op: "jsonld-faq" }),
  mt("jsonld-breadcrumb", "Breadcrumb JSON-LD", "Jb", "Breadcrumb structured data.", ["breadcrumb"], { op: "jsonld-breadcrumb" }),
  mt("robots-txt-generator", "robots.txt Generator", "Rb", "Robots rules including AI crawlers.", ["robots.txt"], { op: "robots-txt" }),
  mt("sitemap-generator", "XML Sitemap Generator", "Sm", "A single-URL sitemap stub.", ["sitemap"], { op: "sitemap-xml" }),
  mt("canonical-tag-generator", "Canonical Tag Generator", "Cn", "A canonical link tag.", ["canonical"], { op: "canonical" }),
  mt("hreflang-generator", "Hreflang Generator", "Hl", "Alternate language link tags.", ["hreflang"], { op: "hreflang" }),
  mt("security-headers", "Security Headers", "Sh", "Baseline security response headers.", ["security headers"], { op: "security-headers" }),
  mt("csp-generator", "CSP Header Generator", "Csp", "A restrictive Content-Security-Policy.", ["csp"], { op: "csp" }),
];
