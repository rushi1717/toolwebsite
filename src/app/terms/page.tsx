import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage } from "@/components/InfoPage";
import { CONTACT_EMAIL, LAST_UPDATED, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: `The terms for using ${SITE_NAME}.`,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <InfoPage title="Terms of Use" updated={LAST_UPDATED} lede={`By using ${SITE_NAME} you agree to these terms.`}>
      <h2>Using the tools</h2>
      <p>
        You may use the tools for personal or commercial work, free of charge. Please do not use the site to break the
        law, to attack or overload it, or to process files you have no right to handle.
      </p>

      <h2>Your content</h2>
      <p>
        Files and text you process stay on your device. You keep all rights to them and you are responsible for having
        the right to use them.
      </p>

      <h2>No warranty</h2>
      <p>
        The site and its tools are provided &quot;as is&quot;, without warranties of any kind. Results may contain
        errors, and a tool may not work in every browser or with every file. See the{" "}
        <Link href="/disclaimer">disclaimer</Link>. Keep a copy of your original files.
      </p>

      <h2>Limit of liability</h2>
      <p>
        To the extent the law allows, we are not liable for any loss or damage that comes from using, or not being able
        to use, the site or its tools.
      </p>

      <h2>Availability and changes</h2>
      <p>
        We may change, add or remove tools, or stop the site, at any time. We may also update these terms; the date at
        the top shows the latest version, and continued use means you accept it.
      </p>

      <h2>Third-party links</h2>
      <p>Links to other sites are for convenience. We do not control them and are not responsible for their content.</p>

      <h2>Contact</h2>
      <p>
        Questions about these terms: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    </InfoPage>
  );
}
