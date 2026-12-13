import type { Tool } from "./tools";
import type { TextStatsConfig } from "@/components/tools/families/TextStats";

const st = (slug: string, name: string, icon: string, desc: string, keywords: string[], config: TextStatsConfig, tag?: "New"): Tool => ({
  slug, name, category: "text", icon, desc, keywords, tag, family: { type: "stat", config },
});

export const STAT_TOOLS: Tool[] = [
  st("character-counter", "Character Counter", "Cc", "Count characters with and without spaces.", ["character count", "chars", "length"], { op: "chars" }),
  st("character-counter-no-spaces", "Character Counter (No Spaces)", "Cs", "Count only the visible characters.", ["characters no spaces"], { op: "chars-no-spaces" }),
  st("sentence-counter", "Sentence Counter", "Sn", "Count sentences and average their length.", ["sentences"], { op: "sentences" }),
  st("paragraph-counter", "Paragraph Counter", "Pg", "Count paragraphs and words per paragraph.", ["paragraphs"], { op: "paragraphs" }),
  st("line-counter", "Line Counter", "Ln", "Count lines, blank lines and the longest line.", ["lines"], { op: "lines" }),
  st("reading-time", "Reading Time Estimator", "Rt", "Estimate reading and speaking time.", ["reading time", "speaking"], { op: "reading-time" }),
  st("extract-emails", "Email Extractor", "Em", "Pull every email address out of text.", ["extract emails"], { op: "emails" }),
  st("extract-urls", "URL Extractor", "Ur", "Pull every link out of text.", ["extract urls", "links"], { op: "urls" }),
  st("extract-hashtags", "Hashtag Extractor", "Ht", "Collect hashtags from a post.", ["hashtags"], { op: "hashtags" }),
  st("extract-mentions", "Mention Extractor", "Mn", "Collect @mentions from a post.", ["mentions"], { op: "mentions" }),
  st("extract-numbers", "Number Extractor", "Nm", "Pull every number out of text.", ["numbers", "digits"], { op: "numbers" }),
  st("extract-phone-numbers", "Phone Number Extractor", "Ph", "Find phone numbers in text.", ["phone", "telephone"], { op: "phones" }),
  st("whitespace-visualizer", "Whitespace Visualizer", "Wv", "Reveal spaces, tabs and invisible characters.", ["whitespace", "invisible"], { op: "whitespace" }),
  st("duplicate-word-finder", "Duplicate Word Finder", "Dw", "Find overused words and accidental doubles.", ["repeated words"], { op: "duplicate-words" }),
];
