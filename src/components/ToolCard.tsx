import Link from "next/link";
import type { Tool } from "@/lib/tools";
import { ToolIcon } from "./ToolIcon";
import { NEW_SLUGS } from "@/lib/new-tools";

type Props = {
  tool: Pick<Tool, "slug" | "name" | "category" | "icon" | "desc" | "tag">;
  compact?: boolean;
};

export function ToolCard({ tool, compact = false }: Props) {
  const badge = tool.tag ?? (NEW_SLUGS.has(tool.slug) ? "New" : null);

  return (
    <Link
      href={`/${tool.slug}`}
      scroll={false}
      className={compact ? "card card--compact" : "card"}
    >
      <ToolIcon slug={tool.slug} category={tool.category} icon={tool.icon} />
      <span className="card-body">
        <span className="card-title">
          {tool.name}
          {badge && (
            <span className="card-tag" data-tag={badge.toLowerCase()}>
              {badge}
            </span>
          )}
        </span>
        {!compact && <span className="card-desc">{tool.desc}</span>}
      </span>
    </Link>
  );
}