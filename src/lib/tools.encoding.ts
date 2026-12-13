import type { Tool } from "./tools";
import type { EncodingFamilyConfig } from "@/components/tools/families/EncodingFamily";

const et = (slug: string, name: string, icon: string, desc: string, keywords: string[], config: EncodingFamilyConfig): Tool => ({
  slug, name, category: "ciphers", icon, desc, keywords, family: { type: "encoding", config },
});

export const ENCODING_TOOLS: Tool[] = [
  et("text-to-hex", "Text to Hex", "Hx", "Encode text as hexadecimal bytes.", ["hex", "encode"], { ops: ["hex"] }),
  et("text-to-binary", "Text to Binary", "Bn", "Encode text as 8-bit binary.", ["binary"], { ops: ["binary"] }),
  et("text-to-octal", "Text to Octal", "Oc", "Encode text as octal bytes.", ["octal"], { ops: ["octal"] }),
  et("ascii-code-converter", "ASCII Code Converter", "As", "Convert characters to ASCII codes and back.", ["ascii", "codes"], { ops: ["ascii"] }),
  et("unicode-escape", "Unicode Escape Converter", "Ue", "Escape or unescape \\u sequences.", ["unicode", "escape"], { ops: ["unicode-escape"] }),
  et("code-point-converter", "Code Point Converter", "Cp", "Show U+ code points, or turn them back into text.", ["code point", "U+"], { ops: ["code-points"] }),
  et("html-entity-encoder", "HTML Entity Encoder", "He", "Escape or unescape HTML entities.", ["html entities"], { ops: ["html"] }),
  et("unicode-inspector", "Unicode Character Inspector", "Ui", "Code point and UTF-8 bytes for every character.", ["unicode", "inspect"], { ops: ["inspect"] }),
];
