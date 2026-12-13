import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage } from "@/components/InfoPage";
import { TOOLS, CATEGORIES } from "@/lib/tools";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: `${SITE_NAME} is a collection of free online tools that run in your browser. Nothing is uploaded and there is no signup.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <InfoPage title={`About ${SITE_NAME}`} lede="Free online tools that run on your device, so your files and text stay with you.">
      <p>
        {SITE_NAME} is a collection of {TOOLS.length} free tools across {CATEGORIES.length} categories: PDF and image
        editing, text and developer utilities, calculators, converters, generators and more.
      </p>
      <h2>Why it exists</h2>
      <p>
        Most online tools ask you to upload your file to a server, create an account, or pay to remove a watermark. We
        wanted tools that do the job straight away, with none of that.
      </p>
      <h2>How it works</h2>
      <p>
        Every tool runs inside your browser using your own device. When you pick a PDF, an image or paste some text, it
        is processed locally and never sent to us. That is why there are no file size limits beyond what your device can
        handle, and why the tools keep working with a slow connection once the page has loaded.
      </p>
      <h2>What you get</h2>
      <ul>
        <li>No account, no signup, no watermark on your results.</li>
        <li>Your files and text are not uploaded.</li>
        <li>Tools grouped by category, with search and filters to find the right one quickly.</li>
      </ul>
      <h2>Get in touch</h2>
      <p>
        Found a bug or want a tool added? Visit the <Link href="/contact">contact page</Link>. See the{" "}
        <Link href="/docs">docs</Link> for tips on using the site.
      </p>
    </InfoPage>
  );
}
