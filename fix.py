import re
import zipfile
from pathlib import Path


def load(p):
    s = Path(p).read_text(encoding="utf-8")
    return s.replace("\r\n", "\n"), ("\r\n" in s)


def save(p, s, crlf):
    Path(p).write_text(s.replace("\n", "\r\n") if crlf else s, encoding="utf-8", newline="")


def fix_tools():
    p = "src/lib/tools.ts"
    s, crlf = load(p)
    if "TEXT_TOOLS" in s:
        print("tools.ts: already patched")
        return
    s = s.replace('| "pdf";', '| "pdf" | "ciphers";', 1)
    assert '"ciphers"' in s, "CategoryId anchor missing"

    anchor = '  { id: "pdf", name: "PDF", blurb: "Combine and create PDF files.", icon: "Pd" },\n'
    assert anchor in s, "category anchor missing"
    s = s.replace(
        anchor,
        anchor + '  { id: "ciphers", name: "Ciphers", blurb: "Encode, decode and decode classic ciphers.", icon: "Cp" },\n',
        1,
    )

    k = "  keywords: string[];\n"
    assert k in s, "keywords anchor missing"
    s = s.replace(
        k,
        k + "  family?: FamilyRef;\n  content?: { intro: string; formula?: string; example?: string; faq?: [string, string][] };\n",
        1,
    )

    a = "const ALL: Tool[] = [\n"
    assert a in s, "ALL anchor missing"
    s = s.replace(a, a + "  ...TEXT_TOOLS,\n  ...UNIT_TOOLS,\n  ...CIPHER_TOOLS,\n", 1)

    s = (
        'import type { FamilyRef } from "./families";\n'
        'import { TEXT_TOOLS } from "./tools.text";\n'
        'import { UNIT_TOOLS } from "./tools.units";\n'
        'import { CIPHER_TOOLS } from "./tools.ciphers";\n\n' + s
    )
    save(p, s, crlf)
    print("tools.ts: patched")


def fix_renderer():
    p = "src/components/ToolRenderer.tsx"
    s, crlf = load(p)
    if "FAMILY_COMPONENTS" in s:
        print("ToolRenderer.tsx: already patched")
        return
    s = s.replace(
        '"use client";\n',
        '"use client";\n\nimport { getTool } from "@/lib/tools";\nimport { FAMILY_COMPONENTS } from "./families";\n',
        1,
    )
    i = s.index("export function ToolRenderer")
    s = s[:i] + (
        "export function ToolRenderer({ slug }: { slug: string }) {\n"
        "  const tool = getTool(slug);\n"
        "  if (tool?.family) {\n"
        "    const Engine = FAMILY_COMPONENTS[tool.family.type];\n"
        "    return Engine ? <Engine config={tool.family.config as never} /> : null;\n"
        "  }\n"
        "  const Tool = TOOL_COMPONENTS[slug];\n"
        "  return Tool ? <Tool /> : null;\n"
        "}\n"
    )
    save(p, s, crlf)
    print("ToolRenderer.tsx: patched")


def fix_page():
    p = "src/app/[slug]/page.tsx"
    s, crlf = load(p)
    if "tool.content" in s:
        print("page.tsx: already patched")
        return
    m = re.search(r'\n([ \t]*)</section>\n[ \t]*<p className="privacy-note">', s)
    assert m, "panel anchor missing"
    indent = m.group(1)
    block = (
        "\n" + indent + "</section>\n"
        + indent + "{tool.content && (\n"
        + indent + '  <section className="tool-copy">\n'
        + indent + "    <p>{tool.content.intro}</p>\n"
        + indent + "    {tool.content.formula && <p><code>{tool.content.formula}</code></p>}\n"
        + indent + '    {tool.content.example && <p className="muted">{tool.content.example}</p>}\n'
        + indent + "    {tool.content.faq?.map(([q, a]) => (\n"
        + indent + "      <details key={q}><summary>{q}</summary><p>{a}</p></details>\n"
        + indent + "    ))}\n"
        + indent + "  </section>\n"
        + indent + ")}\n"
        + indent + '<p className="privacy-note">'
    )
    s = s[: m.start()] + block + s[m.end():]
    save(p, s, crlf)
    print("page.tsx: patched")


fix_tools()
fix_renderer()
fix_page()

files = [
    "src/lib/families.ts", "src/lib/units.ts", "src/lib/tools.text.ts",
    "src/lib/tools.units.ts", "src/lib/tools.ciphers.ts",
    "src/components/families/index.ts",
    "src/components/tools/families/TextTransform.tsx",
    "src/components/tools/families/CipherFamily.tsx",
    "src/components/tools/families/UnitConvert.tsx",
    "src/lib/tools.ts", "src/components/ToolRenderer.tsx", "src/app/[slug]/page.tsx",
]
missing = [f for f in files if not Path(f).exists()]
assert not missing, f"missing files: {missing}"

out = Path("family-tools.zip")
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    for f in files:
        z.write(f, f)
print(f"{out} -> {len(files)} files, {out.stat().st_size} bytes")