"use client";

import { useMemo, useState } from "react";
import { CopyBtn, Field, Output } from "../ui";

export type SocialOpId = "char-limit" | "caption" | "hashtags" | "thread" | "line-breaks" | "bio";

export type SocialFamilyConfig = { op: SocialOpId; limit?: number; platform?: string };

const LIMITS: Record<string, number> = { x: 280, instagram: 2200, linkedin: 3000, tiktok: 2200, youtube: 5000, seo: 160, sms: 160 };

export function SocialFamily({ config }: { config: SocialFamilyConfig }) {
  const [text, setText] = useState("");
  const limit = config.limit ?? LIMITS[config.platform ?? "x"] ?? 280;

  const out = useMemo(() => {
    switch (config.op) {
      case "char-limit": {
        const n = text.length;
        return `${n} / ${limit} characters\n${n > limit ? `${n - limit} over the limit` : `${limit - n} left`}\nWords: ${(text.match(/\S+/g) ?? []).length}`;
      }
      case "caption":
        return text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).join("\n\n");
      case "hashtags": {
        const tags = [...new Set((text.match(/[\p{L}\p{N}]+/gu) ?? []).map((w) => `#${w.toLowerCase()}`))];
        return tags.slice(0, 30).join(" ");
      }
      case "thread": {
        const parts: string[] = [];
        let cur = "";
        for (const w of text.split(/\s+/)) {
          if ((cur + " " + w).trim().length > limit - 6) {
            parts.push(cur.trim());
            cur = w;
          } else cur += " " + w;
        }
        if (cur.trim()) parts.push(cur.trim());
        return parts.map((p, i) => `${i + 1}/${parts.length} ${p}`).join("\n\n");
      }
      case "line-breaks":
        return text.split(/\r?\n/).map((l) => (l.trim() ? l.trim() : "\u00a0")).join("\n");
      case "bio":
        return `${text.length} / ${limit} characters\n${text.length > limit ? "Too long" : "Fits"}`;
      default:
        return "";
    }
  }, [text, limit, config.op]);

  return (
    <div className="stack">
      <Field label="Text">
        <textarea rows={8} value={text} onChange={(e) => setText(e.target.value)} />
      </Field>
      <div className="row"><CopyBtn text={out} /></div>
      <Output value={out} rows={10} mono label="Result" />
    </div>
  );
}
