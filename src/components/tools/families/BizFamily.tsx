"use client";

import { useMemo, useState } from "react";
import { ErrorNote, Field, Num, Output } from "../ui";

export type BizOpId =
  | "margin" | "markup" | "break-even" | "roi" | "roas" | "ctr" | "cpc" | "cpm"
  | "cpa" | "conversion" | "salary-to-hourly" | "hourly-to-salary" | "commission"
  | "discount" | "tip" | "split-bill" | "vat-add" | "vat-remove" | "cac" | "ltv" | "payback";

export type BizFamilyConfig = { op: BizOpId; rate?: number };

const money = (n: number) => n.toLocaleString(undefined, { maximumFractionDigits: 2 });
const pct = (n: number) => `${n.toFixed(2)}%`;

const RUN: Record<BizOpId, (a: number, b: number, rate: number) => string> = {
  margin: (cost, price) => (price ? `Margin: ${pct(((price - cost) / price) * 100)}\nProfit: ${money(price - cost)}` : ""),
  markup: (cost, pctv) => `Selling price: ${money(cost * (1 + pctv / 100))}`,
  "break-even": (fixed, unit) => (unit > 0 ? `Units to break even: ${Math.ceil(fixed / unit)}\nRevenue needed: ${money(Math.ceil(fixed / unit) * unit)}` : "Contribution must be above zero."),
  roi: (cost, gain) => (cost ? `ROI: ${pct(((gain - cost) / cost) * 100)}\nProfit: ${money(gain - cost)}` : ""),
  roas: (spend, revenue) => (spend ? `ROAS: ${(revenue / spend).toFixed(2)}x\nRevenue per unit spend: ${money(revenue / spend)}` : ""),
  ctr: (clicks, impressions) => (impressions ? `CTR: ${pct((clicks / impressions) * 100)}` : ""),
  cpc: (spend, clicks) => (clicks ? `CPC: ${money(spend / clicks)}` : ""),
  cpm: (spend, impressions) => (impressions ? `CPM: ${money((spend / impressions) * 1000)}` : ""),
  cpa: (spend, conversions) => (conversions ? `CPA: ${money(spend / conversions)}` : ""),
  conversion: (conversions, visitors) => (visitors ? `Conversion rate: ${pct((conversions / visitors) * 100)}` : ""),
  "salary-to-hourly": (salary, hours) => (hours ? `Hourly: ${money(salary / (hours * 52))}` : ""),
  "hourly-to-salary": (rate, hours) => `Annual: ${money(rate * hours * 52)}`,
  commission: (sales, rate) => `Commission: ${money((sales * rate) / 100)}`,
  discount: (price, rate) => `Final price: ${money(price * (1 - rate / 100))}\nYou save: ${money((price * rate) / 100)}`,
  tip: (bill, rate) => `Tip: ${money((bill * rate) / 100)}\nTotal: ${money(bill * (1 + rate / 100))}`,
  "split-bill": (bill, people) => (people ? `Each pays: ${money(bill / people)}` : ""),
  "vat-add": (net, rate) => `Gross: ${money(net * (1 + rate / 100))}\nTax: ${money((net * rate) / 100)}`,
  "vat-remove": (gross, rate) => `Net: ${money(gross / (1 + rate / 100))}\nTax: ${money(gross - gross / (1 + rate / 100))}`,
  cac: (spend, customers) => (customers ? `CAC: ${money(spend / customers)}` : ""),
  ltv: (revenue, churn) => (churn ? `LTV: ${money(revenue / (churn / 100))}` : ""),
  payback: (cac, monthly) => (monthly ? `Payback: ${(cac / monthly).toFixed(1)} months` : ""),
};

const LABELS: Record<BizOpId, [string, string]> = {
  margin: ["Cost", "Price"], markup: ["Cost", "Markup %"], "break-even": ["Fixed costs", "Contribution per unit"],
  roi: ["Cost", "Return"], roas: ["Ad spend", "Revenue"], ctr: ["Clicks", "Impressions"], cpc: ["Spend", "Clicks"],
  cpm: ["Spend", "Impressions"], cpa: ["Spend", "Conversions"], conversion: ["Conversions", "Visitors"],
  "salary-to-hourly": ["Annual salary", "Hours per week"], "hourly-to-salary": ["Hourly rate", "Hours per week"],
  commission: ["Sales", "Rate %"], discount: ["Price", "Discount %"], tip: ["Bill", "Tip %"],
  "split-bill": ["Total bill", "People"], "vat-add": ["Net amount", "Tax %"], "vat-remove": ["Gross amount", "Tax %"],
  cac: ["Marketing spend", "New customers"], ltv: ["Monthly revenue per customer", "Monthly churn %"], payback: ["CAC", "Monthly revenue"],
};

export function BizFamily({ config }: { config: BizFamilyConfig }) {
  const [a, setA] = useState("");
  const [b, setB] = useState(config.rate ? String(config.rate) : "");
  const [labelA, labelB] = LABELS[config.op];
  const out = useMemo(() => {
    const x = Number(a);
    const y = Number(b);
    if (!Number.isFinite(x) || !Number.isFinite(y) || a === "" || b === "") return "";
    return RUN[config.op](x, y, y);
  }, [a, b, config.op]);
  return (
    <div className="stack">
      <div className="cols">
        <Num label={labelA} value={a} onChange={setA} />
        <Num label={labelB} value={b} onChange={setB} />
      </div>
      {out ? <Output value={out} rows={5} mono label="Result" /> : <ErrorNote>Fill both fields.</ErrorNote>}
    </div>
  );
}
