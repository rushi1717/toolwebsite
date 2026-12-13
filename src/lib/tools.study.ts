import type { Tool } from "./tools";
import type { StudyFamilyConfig } from "@/components/tools/families/StudyFamily";

const stt = (slug: string, name: string, icon: string, desc: string, keywords: string[], config: StudyFamilyConfig): Tool => ({ slug, name, category: "study", icon, desc, keywords, family: { type: "study", config } });

export const STUDY_TOOLS: Tool[] = [
  stt("gpa-calculator", "GPA Calculator", "Gp", "Average a list of grade points.", ["gpa"], { op: "gpa" }),
  stt("weighted-grade", "Weighted Grade Calculator", "Wg", "Weighted average of scores.", ["weighted grade"], { op: "weighted-grade" }),
  stt("grade-needed", "Grade Needed Calculator", "Gn", "Score needed on the final exam.", ["grade needed"], { op: "grade-needed" }),
  stt("score-to-grade", "Score to Letter Grade", "Sg", "Convert a percentage to a letter.", ["letter grade"], { op: "score-to-grade" }),
  stt("curve-calculator", "Grade Curve Calculator", "Gc", "Add points to a score.", ["curve"], { op: "curve" }),
  stt("final-grade", "Current Grade Calculator", "Fg", "Weighted grade so far.", ["current grade"], { op: "final-grade" }),
];
