import type { Tool } from "./tools";
import type { KitchenFamilyConfig } from "@/components/tools/families/KitchenFamily";

const kt = (slug: string, name: string, icon: string, desc: string, keywords: string[], config: KitchenFamilyConfig): Tool => ({ slug, name, category: "cooking", icon, desc, keywords, family: { type: "kitchen", config } });

export const KITCHEN_TOOLS: Tool[] = [
  kt("recipe-scaler", "Recipe Scaler", "Rs", "Scale a recipe to new servings.", ["scale recipe"], { op: "scale" }),
  kt("cups-to-grams", "Cups to Grams", "Cg", "Convert cups to grams by ingredient.", ["cups to grams"], { op: "cup-to-gram" }),
  kt("grams-to-cups", "Grams to Cups", "Gc", "Convert grams to cups by ingredient.", ["grams to cups"], { op: "gram-to-cup" }),
  kt("oven-temperature", "Oven Temperature Converter", "Ot", "Celsius, Fahrenheit and gas mark.", ["oven temperature"], { op: "oven" }),
  kt("baking-pan-converter", "Baking Pan Converter", "Bp", "Square to round tin sizes.", ["pan size"], { op: "pan" }),
  kt("coffee-ratio", "Coffee Ratio Calculator", "Cf", "Grounds for a chosen ratio.", ["coffee ratio"], { op: "coffee" }),
  kt("brine-calculator", "Brine Calculator", "Br", "Salt for a brine by percentage.", ["brine"], { op: "brine" }),
  kt("dough-hydration", "Dough Hydration", "Dh", "Water for a hydration level.", ["dough"], { op: "dough" }),
  kt("serving-size", "Serving Size Calculator", "Sv", "Divide a total into servings.", ["serving"], { op: "servings" }),
];
