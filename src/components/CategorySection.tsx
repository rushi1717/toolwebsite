import Link from "next/link";
import { TOOLS, type CategoryId, type Tool } from "@/lib/tools";
import { ToolCard } from "./ToolCard";

type Props = {
  id: CategoryId;
  name: string;
  tools: Tool[];
  limit?: number;
};

export function CategorySection({ id, name, tools, limit = 6 }: Props) {
  const total = TOOLS.filter((t) => t.category === id).length;

  return (
    <section className="cat-block" aria-labelledby={`cat-${id}`}>
      <header className="cat-head">
        <h2 id={`cat-${id}`}>{name}</h2>
        <Link href={`/category/${id}`} className="cat-more">
          All {total} →
        </Link>
      </header>
      <div className="tools">
        {tools.slice(0, limit).map((t) => (
          <ToolCard key={t.slug} tool={t} />
        ))}
      </div>
    </section>
  );
}