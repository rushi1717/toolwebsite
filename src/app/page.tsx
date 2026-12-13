import type { Metadata } from "next";
import Link from "next/link";
import { CATEGORIES, TOOLS, type CategoryId } from "@/lib/tools";
import { CategorySection } from "@/components/CategorySection";
import { HOME_TITLE, HOME_DESC, HOME_H1, TAGLINE } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: HOME_TITLE },
  description: HOME_DESC,
  alternates: { canonical: "/" },
};

const FEATURED_ORDER: CategoryId[] = [
  "image",
  "pdf",
  "watermark",
  "student",
  "text",
  "converters",
  "calculators",
  "generators",
  "dev",
];

const FEATURED = FEATURED_ORDER.map((id) => CATEGORIES.find((c) => c.id === id)).filter(
  (c): c is (typeof CATEGORIES)[number] => Boolean(c),
);

const byPopularity = (a: (typeof TOOLS)[number], b: (typeof TOOLS)[number]) =>
  Number(b.tag === "Popular") - Number(a.tag === "Popular");

export default function Home() {
  return (
    <>
      <section className="hero">
        <h1>{HOME_H1}</h1>
        <p className="hero-lede">{TAGLINE}</p>
        <p className="hero-note">
          {TOOLS.length} tools, no signup, no watermark, no upload queue.
        </p>
      </section>

      {FEATURED.map((c) => (
        <CategorySection
          key={c.id}
          id={c.id}
          name={c.name}
          tools={TOOLS.filter((t) => t.category === c.id).sort(byPopularity)}
        />
      ))}

      <p className="see-all-page">
        <Link href="/all-tools">Browse all {TOOLS.length} tools →</Link>
      </p>
    </>
  );
}