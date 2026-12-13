import type { Tool } from "./tools";
import type { GeminiConfig } from "@/components/tools/families/GeminiMark";

const gt = (slug: string, name: string, icon: string, desc: string, keywords: string[], config: GeminiConfig, tag?: "New" | "Popular"): Tool => ({
  slug, name, category: "watermark", icon, desc, keywords, tag, family: { type: "gemini", config },
});

export const GEMINI_TOOLS: Tool[] = [
  gt("gemini-watermark-remover", "Gemini Watermark Remover", "Gw", "Remove the sparkle badge from a Gemini image.", ["gemini watermark", "remove sparkle", "nano banana"], { corner: "br" }, "Popular"),
  gt("ai-image-watermark-remover", "AI Badge Remover (Any Corner)", "Aw", "Crop or patch a badge from any corner of any AI image.", ["ai watermark", "badge"], { corner: "br" }, "New"),
  gt("bing-image-creator-watermark-remover", "Bing Image Creator Watermark Remover", "Bi", "Remove the Bing and Copilot badge from the bottom left.", ["bing watermark", "copilot watermark", "designer"], { corner: "bl" }),
  gt("meta-ai-watermark-remover", "Meta AI Watermark Remover", "Ma", "Remove the Imagined with AI badge from the bottom left.", ["meta ai", "imagined with ai"], { corner: "bl" }),
  gt("adobe-firefly-watermark-remover", "Adobe Firefly Watermark Remover", "Af", "Remove the Firefly badge from the bottom left.", ["firefly watermark"], { corner: "bl" }),
  gt("ideogram-watermark-remover", "Ideogram Watermark Remover", "Id", "Remove the Ideogram badge from the bottom right.", ["ideogram watermark"], { corner: "br" }),
  gt("leonardo-ai-watermark-remover", "Leonardo AI Watermark Remover", "Le", "Remove the Leonardo badge from the bottom right.", ["leonardo watermark"], { corner: "br" }),
  gt("freepik-ai-watermark-remover", "Freepik AI Watermark Remover", "Fp", "Remove the Freepik badge from the corner.", ["freepik watermark"], { corner: "br" }),
  gt("playground-ai-watermark-remover", "Playground AI Watermark Remover", "Pl", "Remove the Playground badge from the corner.", ["playground watermark"], { corner: "br" }),
  gt("dalle-watermark-remover", "DALL-E Badge Remover", "De", "Remove a corner badge from a DALL-E export.", ["dalle watermark", "chatgpt image"], { corner: "br" }),
  gt("top-right-badge-remover", "Top Right Badge Remover", "Tr", "Remove a badge from the top right corner.", ["top right watermark"], { corner: "tr" }),
  gt("top-left-badge-remover", "Top Left Badge Remover", "Tl", "Remove a badge from the top left corner.", ["top left watermark"], { corner: "tl" }),
];
