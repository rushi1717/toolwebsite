import type { Tool } from "./tools";
import type { DateFamilyConfig } from "@/components/tools/families/DateFamily";

const dt = (slug: string, name: string, icon: string, desc: string, keywords: string[], config: DateFamilyConfig): Tool => ({
  slug, name, category: "calculators", icon, desc, keywords, family: { type: "date", config },
});

export const DATE_TOOLS: Tool[] = [
  dt("date-difference", "Date Difference Calculator", "Dd", "Days, weeks, months and years between two dates.", ["days between", "date diff"], { op: "diff" }),
  dt("add-days-to-date", "Add or Subtract Days", "Ad", "The date a chosen number of days away.", ["add days", "subtract days"], { op: "add-days" }),
  dt("week-number", "Week Number Calculator", "Wn", "ISO week number and day of year for a date.", ["week number", "iso week"], { op: "week-number" }),
  dt("date-format-converter", "Date Format Converter", "Df", "A date as ISO 8601, RFC 2822 and Unix time.", ["date format", "iso 8601"], { op: "iso" }),
  dt("relative-time", "Relative Time Calculator", "Rl", "How long ago or from now a date is.", ["time ago", "relative"], { op: "relative" }),
  dt("duration-calculator", "Duration Calculator", "Du", "Minutes as hours and ISO 8601 durations.", ["duration", "hours minutes"], { op: "duration" }),
  dt("working-days-calculator", "Working Days Calculator", "Wd", "Business days between two dates, weekends excluded.", ["working days", "business days"], { op: "working-days" }),
];
