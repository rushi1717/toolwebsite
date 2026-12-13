import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page-head">
      <h1>That page does not exist.</h1>
      <p className="lede">The link may be old or mistyped. <Link href="/">Browse all tools</Link> or use the search box.</p>
    </div>
  );
}