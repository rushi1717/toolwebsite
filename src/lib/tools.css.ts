import type { Tool } from "./tools";
import type { CssFamilyConfig } from "@/components/tools/families/CssFamily";

const ct = (slug: string, name: string, icon: string, desc: string, keywords: string[], config: CssFamilyConfig): Tool => ({ slug, name, category: "design", icon, desc, keywords, family: { type: "css", config } });

export const CSS_TOOLS: Tool[] = [
  ct("css-border-radius", "CSS Border Radius", "Br", "Rounded corner CSS with live preview.", ["border radius"], { op: "radius" }),
  ct("css-box-shadow", "CSS Box Shadow", "Bs", "Layered drop shadow CSS.", ["box shadow"], { op: "box-shadow" }),
  ct("css-text-shadow", "CSS Text Shadow", "Ts", "Text shadow CSS.", ["text shadow"], { op: "text-shadow" }),
  ct("css-linear-gradient", "CSS Linear Gradient", "Lg", "Linear gradient CSS.", ["gradient"], { op: "linear-gradient" }),
  ct("css-radial-gradient", "CSS Radial Gradient", "Rg", "Radial gradient CSS.", ["radial"], { op: "radial-gradient" }),
  ct("css-clamp-generator", "CSS clamp() Generator", "Cl", "Fluid font sizing with clamp().", ["clamp","fluid"], { op: "clamp" }),
  ct("css-glassmorphism", "Glassmorphism Generator", "Gl", "Frosted glass card CSS.", ["glass"], { op: "glass" }),
  ct("css-neumorphism", "Neumorphism Generator", "Ne", "Soft UI shadow CSS.", ["neumorph"], { op: "neumorph" }),
  ct("css-blob-generator", "CSS Blob Generator", "Bl", "Organic blob border radius.", ["blob"], { op: "blob" }),
  ct("css-noise-generator", "CSS Noise Texture", "No", "Grain texture as inline SVG.", ["noise","grain"], { op: "noise" }),
  ct("css-stripes", "CSS Stripe Pattern", "St", "Repeating diagonal stripes.", ["stripes"], { op: "stripes" }),
  ct("css-dots", "CSS Dot Pattern", "Do", "Repeating dot background.", ["dots"], { op: "dots" }),
  ct("css-checkerboard", "CSS Checkerboard", "Ck", "Checkerboard background.", ["checker"], { op: "checks" }),
  ct("css-grid-generator", "CSS Grid Generator", "Gr", "Grid template columns CSS.", ["grid"], { op: "grid" }),
  ct("css-aspect-ratio", "CSS Aspect Ratio", "Ar", "Aspect ratio property.", ["aspect ratio"], { op: "aspect" }),
  ct("css-transition", "CSS Transition Builder", "Tr", "Timing function transition CSS.", ["transition"], { op: "transition" }),
  ct("css-rotate", "CSS Rotate", "Ro", "Transform rotate CSS.", ["rotate"], { op: "rotate" }),
  ct("css-scale", "CSS Scale", "Sc", "Transform scale CSS.", ["scale"], { op: "scale" }),
  ct("css-blur", "CSS Blur Filter", "Bf", "Filter blur CSS.", ["blur"], { op: "blur" }),
  ct("css-outline", "CSS Focus Outline", "Ol", "Accessible focus outline CSS.", ["outline","focus"], { op: "outline" }),
  ct("css-scroll-snap", "CSS Scroll Snap", "Ss", "Horizontal scroll snap CSS.", ["scroll snap"], { op: "scroll-snap" }),
];
