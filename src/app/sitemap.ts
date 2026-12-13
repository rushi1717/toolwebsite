import type { MetadataRoute } from "next";
import { CATEGORIES, TOOLS } from "@/lib/tools";
import { SITE_URL, INFO_PAGES } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: SITE_URL, lastModified: now },
    { url: `${SITE_URL}/all-tools`, lastModified: now },
    ...INFO_PAGES.map((p) => ({ url: `${SITE_URL}${p.href}`, lastModified: now })),
    ...CATEGORIES.map((c) => ({ url: `${SITE_URL}/category/${c.id}`, lastModified: now })),
    ...TOOLS.map((t) => ({ url: `${SITE_URL}/${t.slug}`, lastModified: now })),
  ];
}