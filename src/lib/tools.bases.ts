import type { Tool } from "./tools";
import type { BaseFamilyConfig } from "@/components/tools/families/NumberBase";

const bt = (slug: string, name: string, icon: string, desc: string, keywords: string[], config: BaseFamilyConfig): Tool => ({
  slug, name, category: "converters", icon, desc, keywords, family: { type: "base", config },
});

export const BASE_TOOLS: Tool[] = [
  bt("any-base-converter", "Any Base Converter", "0x", "Convert a number between any two bases from 2 to 36.", ["base", "radix"], { from: 10, to: 2 }),
  bt("binary-to-decimal", "Binary to Decimal", "Bd", "Convert binary numbers to decimal.", ["binary", "decimal"], { from: 2, to: 10 }),
  bt("decimal-to-binary", "Decimal to Binary", "Db", "Convert decimal numbers to binary.", ["decimal", "binary"], { from: 10, to: 2 }),
  bt("hex-to-decimal", "Hex to Decimal", "Hd", "Convert hexadecimal numbers to decimal.", ["hex", "decimal"], { from: 16, to: 10 }),
  bt("decimal-to-hex", "Decimal to Hex", "Dh", "Convert decimal numbers to hexadecimal.", ["decimal", "hex"], { from: 10, to: 16 }),
  bt("octal-to-decimal", "Octal to Decimal", "Od", "Convert octal numbers to decimal.", ["octal"], { from: 8, to: 10 }),
  bt("decimal-to-octal", "Decimal to Octal", "Do", "Convert decimal numbers to octal.", ["octal"], { from: 10, to: 8 }),
  bt("hex-to-binary", "Hex to Binary", "Hb", "Convert hexadecimal values to binary.", ["hex", "binary"], { from: 16, to: 2 }),
  bt("binary-to-hex", "Binary to Hex", "Bh", "Convert binary numbers to hexadecimal.", ["binary", "hex"], { from: 2, to: 16 }),
  bt("decimal-to-base36", "Decimal to Base 36", "D36", "Convert decimal numbers to base 36.", ["base36"], { from: 10, to: 36 }),
  bt("base36-to-decimal", "Base 36 to Decimal", "36D", "Convert base 36 numbers to decimal.", ["base36"], { from: 36, to: 10 }),
  bt("binary-to-octal", "Binary to Octal", "Bo", "Convert binary numbers to octal.", ["binary", "octal"], { from: 2, to: 8 }),
  bt("octal-to-binary", "Octal to Binary", "Ob", "Convert octal numbers to binary.", ["octal", "binary"], { from: 8, to: 2 }),
  bt("hex-to-octal", "Hex to Octal", "Ho", "Convert hexadecimal numbers to octal.", ["hex", "octal"], { from: 16, to: 8 }),
  bt("octal-to-hex", "Octal to Hex", "Oh", "Convert octal numbers to hexadecimal.", ["octal", "hex"], { from: 8, to: 16 }),
];
