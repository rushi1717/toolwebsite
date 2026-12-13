import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage } from "@/components/InfoPage";
import { LAST_UPDATED, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Disclaimer",
  description: `${SITE_NAME} calculators and tools are for general information only and are not professional advice.`,
  alternates: { canonical: "/disclaimer" },
};

export default function DisclaimerPage() {
  return (
    <InfoPage title="Disclaimer" updated={LAST_UPDATED} lede="Tools and calculators here are for general information only.">
      <h2>Not professional advice</h2>
      <p>
        Calculators for loans, EMI, SIP, GST, tax, salary, grades, health (such as BMI) and similar topics give
        estimates based on the numbers you enter and standard formulas. They are not financial, legal, tax, medical or
        academic advice. Please check important figures with a qualified professional or the official source.
      </p>

      <h2>Accuracy</h2>
      <p>
        We work to make the tools correct, but we cannot guarantee that every result is complete, current or free of
        error. Rates, rules, grading schemes and university or government formats change and differ between places.
        Always confirm against your institution, bank or the relevant authority before relying on a result.
      </p>

      <h2>Files and edits</h2>
      <p>
        PDF, image and other file tools change a copy of your file, but results can differ between files and browsers.
        Keep your original, and check the output before you submit or share it.
      </p>

      <h2>Validators and security tools</h2>
      <p>
        Format checkers (such as PAN, IFSC or UPI ID validators) only check that the text looks valid. They do not
        confirm that an account or identity is real. Encryption, hashing and password tools are provided as-is and
        should not be the only protection for highly sensitive data.
      </p>

      <h2>Watermark remover tools</h2>
      <p>
        Only use these on files you own or have permission to edit. You are responsible for following the terms of the
        service that created the file and any copyright law that applies.
      </p>

      <p>
        By using the site you also agree to the <Link href="/terms">terms of use</Link>.
      </p>
    </InfoPage>
  );
}
