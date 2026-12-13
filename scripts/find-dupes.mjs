import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const dir = "src/lib";
const files = (await readdir(dir)).filter((f) => f.startsWith("tools") && f.endsWith(".ts"));
const seen = new Map();

for (const file of files) {
  const lines = (await readFile(join(dir, file), "utf8")).split("\n");
  lines.forEach((line, i) => {
    for (const re of [/slug:\s*"([^"]+)"/g, /\b(?:t|tt|mt|dt|st|ut|ht|ct|bt|gt)\("([^"]+)"/g]) {
      for (const m of line.matchAll(re)) {
        const s = m[1];
        if (!seen.has(s)) seen.set(s, []);
        seen.get(s).push(`${file}:${i + 1}`);
      }
    }
  });
}

const dups = [...seen].filter(([, w]) => w.length > 1);
if (!dups.length) { console.log("No duplicate slugs."); process.exit(0); }
for (const [slug, where] of dups) console.log(`${slug}\n  ${where.join("\n  ")}`);
console.log(`\n${dups.length} duplicate slug(s)`);
