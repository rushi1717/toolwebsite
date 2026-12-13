import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CATEGORIES, TOOLS } from "@/lib/tools";
import { CATEGORY_SEO } from "@/lib/seo";
import { CATEGORY_BADGES, CATEGORY_GROUPS, CATEGORY_INTRO, DEFAULT_BADGES } from "@/lib/category-ui";
import { CategoryBrowser, type CardTool } from "@/components/CategoryBrowser";

export const dynamicParams = false;

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ id: c.id }));
}

type Props = { params: Promise<{ id: string }> };

const sentence = (s: string) => (/[.!?]$/.test(s.trim()) ? s.trim() : `${s.trim()}.`);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const category = CATEGORIES.find((c) => c.id === id);
  if (!category) return {};
  return {
    title: CATEGORY_SEO[category.id]?.seoTitle ?? `Free ${category.name} tools`,
    description:
      CATEGORY_SEO[category.id]?.metaDesc ?? `${sentence(category.blurb)} Free, and they run in your browser.`,
    alternates: { canonical: `/category/${category.id}` },
  };
}

const Check = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);
const Bolt = () => (
  <svg className="ico-bolt" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M13 3 5 13.5h6L10 21l8-10.5h-6L13 3Z" />
  </svg>
);

export default async function CategoryPage({ params }: Props) {
  const { id } = await params;
  const category = CATEGORIES.find((c) => c.id === id);
  if (!category) notFound();
  const tools = TOOLS.filter((t) => t.category === category.id);

  // Filter groups: fail the build on a typo, warn about tools that no group mentions.
  const groups = CATEGORY_GROUPS[category.id] ?? [];
  const inCategory = new Set(tools.map((t) => t.slug));
  for (const g of groups) {
    for (const slug of g.slugs) {
      if (!inCategory.has(slug)) throw new Error(`category-ui.ts: "${slug}" is not a tool in the "${category.id}" category`);
    }
  }
  if (groups.length) {
    const grouped = new Set(groups.flatMap((g) => g.slugs));
    const loose = tools.filter((t) => !grouped.has(t.slug)).map((t) => t.slug);
    if (loose.length) console.warn(`[category-ui] ${category.id}: not in any filter group (still shown under All): ${loose.join(", ")}`);
  }

  const seo = CATEGORY_SEO[category.id];
  const intro = CATEGORY_INTRO[category.id];
  const lede = intro?.lede ?? seo?.lede ?? `${sentence(category.blurb)} Free, and they run in your browser.`;
  const tagline = intro?.tagline;
  const badges = CATEGORY_BADGES[category.id] ?? DEFAULT_BADGES;
  const cards: CardTool[] = tools.map(({ slug, name, category: cat, icon, desc, tag, keywords }) => ({
    slug, name, category: cat, icon, desc, tag, keywords,
  }));

  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/">All tools</Link>
        <span aria-hidden="true">/</span>
        <span>{category.name} tools</span>
      </nav>
      <div className="page-head">
        <h1>{seo?.h1 ?? `${category.name} tools`}</h1>
        <p className="lede">
          {lede}
          {tagline && <span className="lede-line">{tagline}</span>}
        </p>
        <ul className="cat-badges" aria-label="Highlights">
          <li>
            <Bolt />
            <Check className="ico-check-first" />
            {tools.length} Free {tools.length === 1 ? "Tool" : "Tools"}
          </li>
          {badges.map((b) => (
            <li key={b}>
              <Check />
              {b}
            </li>
          ))}
        </ul>
      </div>
      <CategoryBrowser tools={cards} groups={groups} noun={category.name.toLowerCase()} />
    </>
  );
}
