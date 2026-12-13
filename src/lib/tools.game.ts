import type { Tool } from "./tools";
import type { GameFamilyConfig } from "@/components/tools/families/GameFamily";

const gt = (slug: string, name: string, icon: string, desc: string, keywords: string[], config: GameFamilyConfig): Tool => ({ slug, name, category: "gaming", icon, desc, keywords, family: { type: "game", config } });

export const GAME_TOOLS: Tool[] = [
  gt("d4-roller", "d4 Roller", "D4", "Roll four-sided dice.", ["d4"], { op: "dice", sides: 4 }),
  gt("d6-roller", "d6 Roller", "D6", "Roll six-sided dice.", ["d6"], { op: "dice", sides: 6 }),
  gt("d8-roller", "d8 Roller", "D8", "Roll eight-sided dice.", ["d8"], { op: "dice", sides: 8 }),
  gt("d12-roller", "d12 Roller", "D12", "Roll twelve-sided dice.", ["d12"], { op: "dice", sides: 12 }),
  gt("d20-roller", "d20 Roller", "D20", "Roll twenty-sided dice.", ["d20"], { op: "dice", sides: 20 }),
  gt("d100-roller", "d100 Roller", "D100", "Roll percentile dice.", ["d100"], { op: "dice", sides: 100 }),
  gt("advantage-roller", "Advantage Roller", "Adv", "Roll two d20 and keep the higher.", ["advantage"], { op: "advantage" }),
  gt("exploding-dice", "Exploding Dice", "Ex", "Dice that reroll on the maximum.", ["exploding"], { op: "exploding" }),
  gt("initiative-tracker", "Initiative Tracker", "In", "Roll and sort initiative order.", ["initiative"], { op: "initiative" }),
  gt("loot-generator", "Loot Generator", "Lt", "Random fantasy loot.", ["loot"], { op: "loot" }),
  gt("fantasy-name-generator", "Fantasy Name Generator", "Fn", "Made-up character names.", ["name generator"], { op: "name" }),
  gt("xp-to-level", "XP to Level", "Xp", "XP threshold and proficiency bonus.", ["xp level"], { op: "xp" }),
];
