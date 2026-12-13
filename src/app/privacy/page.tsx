import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage } from "@/components/InfoPage";
import { CONTACT_EMAIL, LAST_UPDATED, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${SITE_NAME} handles your data: tools run in your browser and your files are not uploaded.`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <InfoPage title="Privacy Policy" updated={LAST_UPDATED} lede="The short version: your files and text stay on your device.">
      <h2>Your files and text</h2>
      <p>
        The tools on {SITE_NAME} run in your browser. Files you open and text you type or paste are processed on your own
        device and are not sent to our servers. We cannot see them and do not store them.
      </p>

      <h2>What is stored on your device</h2>
      <p>The site saves a few small items in your browser&apos;s local storage so it works the way you left it:</p>
      <ul>
        <li>Your light or dark theme choice.</li>
        <li>Your recent searches in the site search box. You can clear them from the search box, or by clearing your browser data.</li>
      </ul>
      <p>These stay in your browser. We do not receive them.</p>

      <h2>Information we may receive</h2>
      <p>
        Like any website, the server or hosting provider that delivers these pages may keep standard technical logs (for
        example IP address, browser type, requested page and time). We use this only to keep the site running and secure.
      </p>
      <p>
        If you email us, we receive your email address and whatever you write, and we use it only to reply to you.
      </p>

      <h2>Advertising and analytics</h2>
      <p>
        At the time of writing this site does not run advertising or analytics. If that changes, for example with
        third-party ads or an analytics service that uses cookies, this page will be updated first to say what is
        collected, who receives it and how to opt out.
      </p>

      <h2>Cookies</h2>
      <p>We do not set cookies ourselves. Any third-party services added later will be described on this page.</p>

      <h2>Children</h2>
      <p>This site is not directed at children under 13, and we do not knowingly collect personal information from them.</p>

      <h2>Changes</h2>
      <p>We may update this policy. The date at the top shows when it last changed.</p>

      <h2>Questions</h2>
      <p>
        Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> or see the <Link href="/contact">contact page</Link>.
      </p>
    </InfoPage>
  );
}
