import Link from "next/link";

type Props = {
  title: string;
  lede?: string;
  updated?: string;
  children: React.ReactNode;
};

/** Shared layout for About, Contact, Privacy, Terms, Disclaimer and Docs. */
export function InfoPage({ title, lede, updated, children }: Props) {
  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/">All tools</Link>
        <span aria-hidden="true">/</span>
        <span>{title}</span>
      </nav>
      <div className="page-head">
        <h1>{title}</h1>
        {lede && <p className="lede">{lede}</p>}
        {updated && <p className="info-updated">Last updated: {updated}</p>}
      </div>
      <div className="info-body">{children}</div>
    </>
  );
}
