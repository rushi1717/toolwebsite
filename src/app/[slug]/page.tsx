import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CATEGORIES, TOOLS, getTool } from "@/lib/tools";
import { ToolRenderer } from "@/components/ToolRenderer";
import { ToolCard } from "@/components/ToolCard";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return TOOLS.map((t) => ({ slug: t.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tool = getTool((await params).slug);
  if (!tool) return {};
  return {
    title: tool.seoTitle ?? `${tool.name}: Free Online Tool`,
    description: tool.metaDesc ?? tool.desc,
    alternates: { canonical: `/${tool.slug}` },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      url: `/${tool.slug}`,
      title: tool.seoTitle ?? `${tool.name}: Free Online Tool`,
      description: tool.metaDesc ?? tool.desc,
    },
    twitter: {
      card: "summary",
      title: tool.seoTitle ?? `${tool.name}: Free Online Tool`,
      description: tool.metaDesc ?? tool.desc,
    },
  };
}

export default async function ToolPage({ params }: Props) {
  const tool = getTool((await params).slug);
  if (!tool) notFound();
  const category = CATEGORIES.find((c) => c.id === tool.category)!;
  const related = [
    ...TOOLS.filter(
      (t) => t.category === tool.category && t.slug !== tool.slug,
    ),
    ...TOOLS.filter((t) => t.category !== tool.category),
  ].slice(0, 4);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: tool.name,
    description: tool.metaDesc ?? tool.desc,
    url: `${SITE_URL}/${tool.slug}`,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    publisher: { "@type": "Organization", name: SITE_NAME },
  };
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "All tools", item: `${SITE_URL}/` },
      {
        "@type": "ListItem",
        position: 2,
        name: category.name,
        item: `${SITE_URL}/category/${category.id}`,
      },
      { "@type": "ListItem", position: 3, name: tool.name, item: `${SITE_URL}/${tool.slug}` },
    ],
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/">All tools</Link>
        <span aria-hidden="true">/</span>
        <Link href={`/category/${category.id}`}>{category.name}</Link>
      </nav>
      <div className="page-head">
        <h1>{tool.h1 ?? tool.name}</h1>
        <p className="lede">{tool.desc}</p>
      </div>
      <section className="panel" aria-label={tool.name}>
        <ToolRenderer slug={tool.slug} />
      </section>
      {tool.content && (
        <section className="tool-copy" aria-label={`About ${tool.name}`}>
          <h2>About this tool</h2>
          <p>{tool.content.intro}</p>
          {tool.content.steps && tool.content.steps.length > 0 && (
            <>
              <h2>How to use it</h2>
              <ol>
                {tool.content.steps.map((st) => (
                  <li key={st}>{st}</li>
                ))}
              </ol>
            </>
          )}
          {tool.content.formula && (
            <p>
              <code>{tool.content.formula}</code>
            </p>
          )}
          {tool.content.example && (
            <>
              <h2>Example</h2>
              {typeof tool.content.example === "string" ? (
                <p>{tool.content.example}</p>
              ) : (
                <dl className="example">
                  <dt>Input</dt>
                  <dd>{tool.content.example.input}</dd>
                  <dt>Result</dt>
                  <dd>{tool.content.example.output}</dd>
                  {tool.content.example.note && <dd className="muted">{tool.content.example.note}</dd>}
                </dl>
              )}
            </>
          )}
          {tool.content.useCases && tool.content.useCases.length > 0 && (
            <>
              <h2>Common uses</h2>
              <ul>
                {tool.content.useCases.map((u) => (
                  <li key={u}>{u}</li>
                ))}
              </ul>
            </>
          )}
          {tool.content.limits && tool.content.limits.length > 0 && (
            <>
              <h2>Good to know</h2>
              <ul>
                {tool.content.limits.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </>
          )}
          {tool.content.privacy && (
            <>
              <h2>Privacy</h2>
              <p>{tool.content.privacy}</p>
            </>
          )}
          {tool.content.faq && tool.content.faq.length > 0 && (
            <>
              <h2>Frequently asked questions</h2>
              {tool.content.faq.map(([q, a]) => (
                <details key={q}>
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </>
          )}
        </section>
      )}
      <p className="privacy-note">
        Runs in your browser. What you enter here is not sent to a server.
      </p>
      <section className="related" aria-labelledby="related-h">
        <h2 id="related-h">More tools</h2>
        <div className="tools">
          {related.map((t) => (
            <ToolCard key={t.slug} tool={t} />
          ))}
        </div>
      </section>
    </>
  );
}
