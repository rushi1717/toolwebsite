"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import { getTool } from "@/lib/tools";
import { FAMILY_COMPONENTS } from "./families";

const Loading = () => <p className="muted">Loading tool...</p>;

const TOOL_COMPONENTS: Record<string, ComponentType> = {
  "word-counter": dynamic(() => import("./tools/text").then((m) => m.WordCounter), { loading: Loading }),
  "case-converter": dynamic(() => import("./tools/text").then((m) => m.CaseConverter), { loading: Loading }),
  "remove-duplicate-lines": dynamic(() => import("./tools/text").then((m) => m.RemoveDuplicateLines), { loading: Loading }),
  "sort-lines": dynamic(() => import("./tools/text").then((m) => m.SortLines), { loading: Loading }),
  "find-replace": dynamic(() => import("./tools/text").then((m) => m.FindReplace), { loading: Loading }),
  "slug-generator": dynamic(() => import("./tools/text").then((m) => m.SlugGenerator), { loading: Loading }),
  "lorem-ipsum": dynamic(() => import("./tools/text").then((m) => m.LoremIpsum), { loading: Loading }),
  "json-formatter": dynamic(() => import("./tools/dev").then((m) => m.JsonFormatter), { loading: Loading }),
  "base64": dynamic(() => import("./tools/dev").then((m) => m.Base64Tool), { loading: Loading }),
  "url-encoder": dynamic(() => import("./tools/dev").then((m) => m.UrlEncoder), { loading: Loading }),
  "hash-generator": dynamic(() => import("./tools/dev").then((m) => m.HashGenerator), { loading: Loading }),
  "uuid-generator": dynamic(() => import("./tools/dev").then((m) => m.UuidGenerator), { loading: Loading }),
  "timestamp-converter": dynamic(() => import("./tools/dev").then((m) => m.TimestampConverter), { loading: Loading }),
  "jwt-decoder": dynamic(() => import("./tools/dev").then((m) => m.JwtDecoder), { loading: Loading }),
  "regex-tester": dynamic(() => import("./tools/dev").then((m) => m.RegexTester), { loading: Loading }),
  "percentage-calculator": dynamic(() => import("./tools/calc").then((m) => m.PercentageCalculator), { loading: Loading }),
  "age-calculator": dynamic(() => import("./tools/calc").then((m) => m.AgeCalculator), { loading: Loading }),
  "bmi-calculator": dynamic(() => import("./tools/calc").then((m) => m.BmiCalculator), { loading: Loading }),
  "emi-calculator": dynamic(() => import("./tools/calc").then((m) => m.EmiCalculator), { loading: Loading }),
  "sip-calculator": dynamic(() => import("./tools/calc").then((m) => m.SipCalculator), { loading: Loading }),
  "gst-calculator": dynamic(() => import("./tools/calc").then((m) => m.GstCalculator), { loading: Loading }),
  "unit-converter": dynamic(() => import("./tools/convert").then((m) => m.UnitConverter), { loading: Loading }),
  "color-converter": dynamic(() => import("./tools/convert").then((m) => m.ColorConverter), { loading: Loading }),
  "number-base-converter": dynamic(() => import("./tools/convert").then((m) => m.NumberBaseConverter), { loading: Loading }),
  "csv-json-converter": dynamic(() => import("./tools/convert").then((m) => m.CsvJsonConverter), { loading: Loading }),
  "password-generator": dynamic(() => import("./tools/generate").then((m) => m.PasswordGenerator), { loading: Loading }),
  "qr-code-generator": dynamic(() => import("./tools/generate").then((m) => m.QrCodeGenerator), { loading: Loading }),
  "image-resizer": dynamic(() => import("./tools/image").then((m) => m.ImageResizer), { loading: Loading }),
  "image-compressor": dynamic(() => import("./tools/image").then((m) => m.ImageCompressor), { loading: Loading }),
  "image-converter": dynamic(() => import("./tools/image").then((m) => m.ImageConverter), { loading: Loading }),
  "merge-pdf": dynamic(() => import("./tools/pdf").then((m) => m.MergePdf), { loading: Loading }),
  "images-to-pdf": dynamic(() => import("./tools/pdf").then((m) => m.ImagesToPdf), { loading: Loading }),
};

export function ToolRenderer({ slug }: { slug: string }) {
  const tool = getTool(slug);
  if (tool?.family) {
    const Engine = FAMILY_COMPONENTS[tool.family.type];
    return Engine ? <Engine config={tool.family.config as never} /> : null;
  }
  const Tool = TOOL_COMPONENTS[slug];
  return Tool ? <Tool /> : null;
}
