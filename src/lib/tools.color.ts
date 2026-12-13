import type { Tool } from "./tools";
import type { ColorFamilyConfig } from "@/components/tools/families/ColorFamily";

const cl = (slug: string, name: string, icon: string, desc: string, keywords: string[], config: ColorFamilyConfig): Tool => ({ slug, name, category: "design", icon, desc, keywords, family: { type: "color", config } });

export const COLOR_TOOLS: Tool[] = [
  cl("hex-to-rgb", "HEX to RGB", "Hr", "Convert hex to rgb().", ["hex to rgb"], { op: "hex-to-rgb" }),
  cl("rgb-to-hex", "RGB to HEX", "Rh", "Convert rgb() to hex.", ["rgb to hex"], { op: "rgb-to-hex" }),
  cl("hex-to-hsl", "HEX to HSL", "Hh", "Convert hex to hsl().", ["hex to hsl"], { op: "hex-to-hsl" }),
  cl("hsl-to-hex", "HSL to HEX", "Hl", "Convert hsl() to hex.", ["hsl to hex"], { op: "hsl-to-hex" }),
  cl("hex-to-cmyk", "HEX to CMYK", "Hc", "Convert hex to CMYK for print.", ["cmyk"], { op: "hex-to-cmyk" }),
  cl("color-shades", "Color Shades", "Sh", "Darker steps of one colour.", ["shades"], { op: "shades" }),
  cl("color-tints", "Color Tints", "Ti", "Lighter steps of one colour.", ["tints"], { op: "tints" }),
  cl("color-tones", "Color Tones", "To", "Desaturated steps of one colour.", ["tones"], { op: "tones" }),
  cl("complementary-color", "Complementary Color", "Co", "The opposite colour.", ["complement"], { op: "complement" }),
  cl("triadic-colors", "Triadic Colors", "Tri", "Three evenly spaced colours.", ["triad"], { op: "triad" }),
  cl("analogous-colors", "Analogous Colors", "An", "Neighbouring colours.", ["analogous"], { op: "analogous" }),
  cl("split-complementary", "Split Complementary", "Sp", "Split complementary set.", ["split"], { op: "split" }),
  cl("monochrome-palette", "Monochrome Palette", "Mo", "Six steps of one hue.", ["monochrome"], { op: "monochrome" }),
  cl("random-color", "Random Color", "Rc", "A random hex colour.", ["random color"], { op: "random" }),
  cl("color-luminance", "Relative Luminance", "Lu", "WCAG relative luminance.", ["luminance"], { op: "luminance" }),
  cl("color-contrast-ratio", "Contrast Ratio", "Cr", "WCAG contrast between two colours.", ["contrast","wcag"], { op: "contrast" }),
  cl("tailwind-color-ramp", "Tailwind Color Ramp", "Tw", "50 to 950 CSS variable ramp.", ["tailwind"], { op: "tailwind" }),
  cl("color-mixer", "Color Mixer", "Cx", "Mix two colours evenly.", ["mix"], { op: "mix" }),
];
