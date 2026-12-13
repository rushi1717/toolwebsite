import type { Tool } from "./tools";
import type { SocialFamilyConfig } from "@/components/tools/families/SocialFamily";

const sot = (slug: string, name: string, icon: string, desc: string, keywords: string[], config: SocialFamilyConfig): Tool => ({ slug, name, category: "social", icon, desc, keywords, family: { type: "social", config } });

export const SOCIAL_TOOLS: Tool[] = [
  sot("x-character-counter", "X Character Counter", "Xc", "Live 280 character limit for X.", ["twitter limit"], { op: "char-limit", platform: "x" }),
  sot("instagram-character-counter", "Instagram Character Counter", "Ic", "Live 2200 character limit.", ["instagram limit"], { op: "char-limit", platform: "instagram" }),
  sot("linkedin-character-counter", "LinkedIn Character Counter", "Lc", "Live 3000 character limit.", ["linkedin limit"], { op: "char-limit", platform: "linkedin" }),
  sot("meta-description-length", "Meta Description Length", "Md", "Check against the 160 character limit.", ["meta length"], { op: "char-limit", platform: "seo" }),
  sot("sms-length-checker", "SMS Length Checker", "Sms", "Check against the 160 character limit.", ["sms"], { op: "char-limit", platform: "sms" }),
  sot("caption-formatter", "Caption Formatter", "Cf", "Tidy a caption into clean paragraphs.", ["caption"], { op: "caption" }),
  sot("hashtag-formatter", "Hashtag Formatter", "Hf", "Turn words into unique hashtags.", ["hashtags"], { op: "hashtags" }),
  sot("thread-splitter", "Thread Splitter", "Th", "Split text into numbered posts.", ["thread"], { op: "thread" }),
  sot("line-break-formatter", "Line Break Formatter", "Lb", "Keep blank lines in a post.", ["line breaks"], { op: "line-breaks" }),
  sot("bio-length-checker", "Bio Length Checker", "Bl", "Check a bio against the limit.", ["bio"], { op: "bio" }),
];
