import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage } from "@/components/InfoPage";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact ${SITE_NAME}: report a bug, request a tool or ask a question.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <InfoPage title="Contact" lede="Report a bug, request a tool or ask a question.">
      <div className="info-card">
        <p>
          <strong>Email:</strong> <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </p>
      </div>
      <h2>When you write</h2>
      <ul>
        <li>For a bug, tell us which tool, what you did, what you expected and what happened. Your browser and device help too.</li>
        <li>For a new tool, describe what it should take as input and what it should produce.</li>
        <li>Please do not send sensitive files or personal data by email. We never need them to fix a tool.</li>
      </ul>
      <p>
        Before writing, the <Link href="/docs">docs</Link> may already have your answer. We read every message, but we
        cannot promise a reply time.
      </p>
    </InfoPage>
  );
}
