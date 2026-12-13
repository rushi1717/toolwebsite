import type { Tool } from "./tools";
import type { CareerFamilyConfig } from "@/components/tools/families/CareerFamily";

const cat = (
  slug: string,
  name: string,
  icon: string,
  desc: string,
  keywords: string[],
  config: CareerFamilyConfig,
): Tool => ({
  slug,
  name,
  category: "career",
  icon,
  desc,
  keywords,
  family: { type: "career", config },
});

export const CAREER_TOOLS: Tool[] = [
  cat(
    "ats-keyword-match",
    "ATS Keyword Match",
    "At",
    "Compare a resume against a job description.",
    ["ats"],
    { op: "ats-match" },
  ),
  cat(
    "resume-bullet-scorer",
    "Resume Bullet Scorer",
    "Rb",
    "Score bullets for verbs and numbers.",
    ["bullet score"],
    { op: "bullet-score" },
  ),
  cat(
    "cliche-finder",
    "Cliché Finder",
    "Cf",
    "Spot tired resume phrases.",
    ["cliche"],
    { op: "cliche" },
  ),
  cat(
    "pronoun-balance",
    "Pronoun Balance Check",
    "Pb",
    "Count first person versus plural.",
    ["pronouns"],
    { op: "pronouns" },
  ),
  cat(
    "cover-letter-length",
    "Cover Letter Length",
    "Cl",
    "Word count and skim time.",
    ["cover letter"],
    { op: "length" },
  ),
];
