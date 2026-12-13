import re
from pathlib import Path


def drop_lines(path, prefixes):
    p = Path(path)
    s = p.read_text(encoding="utf-8")
    kept, removed = [], []
    for line in s.split("\n"):
        if any(line.strip().startswith(x) for x in prefixes):
            removed.append(line.strip()[:70])
            continue
        kept.append(line)
    p.write_text("\n".join(kept), encoding="utf-8", newline="")
    print(f"{path}: removed {len(removed)}")
    for r in removed:
        print("   -", r)


drop_lines("src/lib/tools.text.ts", ['tt("remove-duplicate-lines"', 'tt("slug-generator"'])
drop_lines("src/lib/tools.units.ts", ['ut("unit-converter"'])

# Build-time guard: two tools with one slug now fail the build instead of warning in the console.
p = Path("src/lib/tools.ts")
s = p.read_text(encoding="utf-8")
if "Duplicate tool slug" not in s:
    anchor = "\n// Small label shown on a card."
    assert anchor in s, "anchor missing"
    guard = (
        "\n// Fail the build if two tools share a slug.\n"
        "{\n"
        "  const seen = new Set<string>();\n"
        "  for (const tool of ALL) {\n"
        "    if (seen.has(tool.slug)) throw new Error(`Duplicate tool slug: ${tool.slug}`);\n"
        "    seen.add(tool.slug);\n"
        "  }\n"
        "}\n"
    )
    s = s.replace(anchor, guard + anchor, 1)
    p.write_text(s, encoding="utf-8", newline="")
    print("tools.ts: guard added")
else:
    print("tools.ts: guard already present")

slugs = []
for f in ["src/lib/tools.text.ts", "src/lib/tools.units.ts", "src/lib/tools.ciphers.ts", "src/lib/tools.ts"]:
    slugs += re.findall(r'(?:tt|ut|ct|t)\(\s*"([^"]+)"', Path(f).read_text(encoding="utf-8"))
dupes = sorted({x for x in slugs if slugs.count(x) > 1})
print("remaining duplicate slugs:", dupes or "none")
print("literal tool entries:", len(slugs))