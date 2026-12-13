import type { Metadata } from "next";
import { CATEGORIES, TOOLS } from "@/lib/tools";
import { ToolCard } from "@/components/ToolCard";

export const metadata: Metadata = {
  title: `All ${TOOLS.length} free online tools`,
  description:
    "Browse every tool by category: PDF, image, student, calculators, developer and more. All free, and all run in your browser.",
  alternates: { canonical: "/all-tools" },
};

export default function AllToolsPage() {
  return (
    <>
      <div className="page-head">
        <h1>All tools</h1>
        <p className="lede">
          {TOOLS.length} tools, grouped by category. Nothing is uploaded.
        </p>
      </div>

      <nav className="jump" aria-label="Jump to category">
        {CATEGORIES.map((c) => (
          <a key={c.id} href={`#${c.id}`}>
            {c.name}
          </a>
        ))}
      </nav>

      {CATEGORIES.map((c) => {
        const list = TOOLS.filter((t) => t.category === c.id);
        if (!list.length) return null;
        return (
          <section key={c.id} id={c.id} className="cat-block">
            <h2 className="cat-head-plain">
              {c.name} <span className="muted">{list.length}</span>
            </h2>
            <div className="tools">
              {list.map((t) => (
                <ToolCard key={t.slug} tool={t} compact />
              ))}
            </div>
          </section>
        );
      })}
    </>
  );
}