import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage } from "@/components/InfoPage";
import { CATEGORIES, TOOLS } from "@/lib/tools";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Docs: How to use the tools",
  description: `How to find and use ${SITE_NAME} tools: search, categories, filters, privacy and troubleshooting.`,
  alternates: { canonical: "/docs" },
};

const FAQ: [string, string][] = [
  ["Do I need an account?", "No. There is no signup and no login."],
  ["Are my files uploaded?", "No. Tools run in your browser, so files and text stay on your device."],
  ["Is there a file size limit?", "We set none. The limit is your device's memory, so very large PDFs or images may be slow on older phones."],
  ["A tool is not working. What should I try?", "Reload the page, try a current version of Chrome, Edge, Firefox or Safari, and check that the file is not password-protected or corrupted. Still stuck? Tell us on the contact page."],
  ["Does it work offline?", "Once a tool page has loaded, the processing itself does not need the internet."],
];

export default function DocsPage() {
  return (
    <InfoPage title="Docs" lede={`How to find and use the ${TOOLS.length} tools on ${SITE_NAME}.`}>
      <h2>Getting started</h2>
      <ol>
        <li>Pick a category from the sidebar, or search for what you need.</li>
        <li>Open a tool, then add your file or type your text.</li>
        <li>Adjust the options, then copy or download the result.</li>
      </ol>
      <p>Everything happens in your browser. Nothing is uploaded.</p>

      <h2>Finding a tool</h2>
      <ul>
        <li>
          <strong>Search:</strong> press <kbd>Ctrl</kbd> + <kbd>K</kbd> (<kbd>⌘</kbd> + <kbd>K</kbd> on Mac) or click the
          search box at the top. Try words like &quot;merge pdf&quot;, &quot;emi&quot; or &quot;resize&quot;.
        </li>
        <li>
          <strong>Categories:</strong> use the sidebar, or see <Link href="/all-tools">all tools</Link> on one page.
        </li>
        <li>
          <strong>Filters:</strong> inside a category, use the tabs (such as Popular or a topic group) to narrow the list.
          On bigger categories there is also a search box for that category.
        </li>
      </ul>

      <h2>Categories</h2>
      <ul className="info-cats">
        {CATEGORIES.map((c) => (
          <li key={c.id}>
            <Link href={`/category/${c.id}`}>{c.name}</Link>{" "}
            <span>({TOOLS.filter((t) => t.category === c.id).length})</span>
            <br />
            <span>{c.blurb}</span>
          </li>
        ))}
      </ul>

      <h2>Privacy</h2>
      <p>
        Files and text are processed on your device and not sent to us. The site only keeps your theme and recent
        searches in your browser. Read the full <Link href="/privacy">privacy policy</Link>.
      </p>

      <h2>Tips</h2>
      <ul>
        <li>Keep your original file. Tools produce a new copy.</li>
        <li>For calculators, double-check the units and the formula the tool describes.</li>
        <li>Use the light or dark toggle in the top bar if the page is hard to read.</li>
      </ul>

      <h2>FAQ</h2>
      {FAQ.map(([q, a]) => (
        <div key={q}>
          <h3>{q}</h3>
          <p>{a}</p>
        </div>
      ))}

      <p>
        More questions? <Link href="/contact">Contact us</Link>.
      </p>
    </InfoPage>
  );
}
