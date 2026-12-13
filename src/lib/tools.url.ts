import type { Tool } from "./tools";
import type { UrlFamilyConfig } from "@/components/tools/families/UrlFamily";

const ut = (slug: string, name: string, icon: string, desc: string, keywords: string[], config: UrlFamilyConfig): Tool => ({
  slug, name, category: "dev", icon, desc, keywords, family: { type: "url", config },
});

export const URL_TOOLS: Tool[] = [
  ut("url-parser", "URL Parser", "Up", "Break a URL into protocol, host, path and query.", ["url parser"], { op: "parse" }),
  ut("url-cleaner", "URL Tracking Cleaner", "Uc", "Strip utm_, fbclid, gclid and other tracking.", ["clean url", "tracking"], { op: "clean" }),
  ut("query-string-parser", "Query String Parser", "Qp", "List every parameter in a URL, decoded.", ["query string", "params"], { op: "query-parse" }),
  ut("query-string-builder", "Query String Builder", "Qb", "Build a properly encoded query string.", ["query builder"], { op: "query-build" }),
  ut("utm-link-builder", "UTM Link Builder", "Ub", "Add campaign parameters to a link.", ["utm", "campaign"], { op: "utm" }),
];
