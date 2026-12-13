import type { Tool } from "./tools";
import type { BizFamilyConfig } from "@/components/tools/families/BizFamily";

const bt = (slug: string, name: string, icon: string, desc: string, keywords: string[], config: BizFamilyConfig): Tool => ({ slug, name, category: "business", icon, desc, keywords, family: { type: "biz", config } });

export const BUSINESS_TOOLS: Tool[] = [
  bt("profit-margin", "Profit Margin Calculator", "Pm", "Margin and profit from cost and price.", ["margin"], { op: "margin" }),
  bt("markup-calculator", "Markup Calculator", "Mk", "Selling price from cost and markup.", ["markup"], { op: "markup" }),
  bt("break-even-calculator", "Break-even Calculator", "Be", "Units needed to cover fixed costs.", ["break even"], { op: "break-even" }),
  bt("roi-calculator", "ROI Calculator", "Roi", "Return on investment.", ["roi"], { op: "roi" }),
  bt("roas-calculator", "ROAS Calculator", "Roa", "Return on ad spend.", ["roas"], { op: "roas" }),
  bt("ctr-calculator", "CTR Calculator", "Ctr", "Click-through rate.", ["ctr"], { op: "ctr" }),
  bt("cpc-calculator", "CPC Calculator", "Cpc", "Cost per click.", ["cpc"], { op: "cpc" }),
  bt("cpm-calculator", "CPM Calculator", "Cpm", "Cost per thousand impressions.", ["cpm"], { op: "cpm" }),
  bt("cpa-calculator", "CPA Calculator", "Cpa", "Cost per acquisition.", ["cpa"], { op: "cpa" }),
  bt("conversion-rate", "Conversion Rate Calculator", "Cvr", "Conversions per visitor.", ["conversion rate"], { op: "conversion" }),
  bt("salary-to-hourly", "Salary to Hourly", "Sth", "Annual salary as an hourly rate.", ["salary hourly"], { op: "salary-to-hourly" }),
  bt("hourly-to-salary", "Hourly to Salary", "Hts", "Hourly rate as an annual salary.", ["hourly salary"], { op: "hourly-to-salary" }),
  bt("commission-calculator", "Commission Calculator", "Cm", "Sales commission earned.", ["commission"], { op: "commission" }),
  bt("discount-calculator", "Discount Calculator", "Dc", "Sale price and savings.", ["discount"], { op: "discount" }),
  bt("tip-calculator", "Tip Calculator", "Tip", "Tip amount and total.", ["tip"], { op: "tip" }),
  bt("split-bill-calculator", "Split Bill Calculator", "Sb", "Split a bill between people.", ["split bill"], { op: "split-bill" }),
  bt("vat-adder", "Add VAT or GST", "Va", "Add tax to a net price.", ["vat add"], { op: "vat-add" }),
  bt("vat-remover", "Remove VAT or GST", "Vr", "Extract tax from a gross price.", ["vat remove"], { op: "vat-remove" }),
  bt("cac-calculator", "CAC Calculator", "Cac", "Customer acquisition cost.", ["cac"], { op: "cac" }),
  bt("ltv-calculator", "LTV Calculator", "Ltv", "Customer lifetime value.", ["ltv"], { op: "ltv" }),
  bt("payback-period", "Payback Period", "Pb", "Months to recover acquisition cost.", ["payback"], { op: "payback" }),
  bt("margin-from-price", "Margin from Price", "Mp", "Margin when cost is below price.", ["margin price"], { op: "margin" }),
];
