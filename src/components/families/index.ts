import dynamic from "next/dynamic";
import type { ComponentType } from "react";

const Loading = () => null;

export const FAMILY_COMPONENTS: Record<string, ComponentType<{ config: never }>> = {
  studentCalc: dynamic(() => import("@/components/tools/families/StudentCalc").then((m) => m.StudentCalc), { loading: Loading }),
  studentDocs: dynamic(() => import("@/components/tools/families/StudentDocs").then((m) => m.StudentDocs), { loading: Loading }),
  dev: dynamic(() => import("@/components/tools/families/DevFamily").then((m) => m.DevFamily), { loading: Loading }),
  text: dynamic(() => import("@/components/tools/families/TextTransform").then((m) => m.TextTransform), { loading: Loading }),
  unit: dynamic(() => import("@/components/tools/families/UnitConvert").then((m) => m.UnitConvert), { loading: Loading }),
  cipher: dynamic(() => import("@/components/tools/families/CipherFamily").then((m) => m.CipherFamily), { loading: Loading }),
  generator: dynamic(() => import("@/components/tools/families/GeneratorFamily").then((m) => m.GeneratorFamily), { loading: Loading }),
  image: dynamic(() => import("@/components/tools/families/ImageOp").then((m) => m.ImageOp), { loading: Loading }),
  imageCrop: dynamic(() => import("@/components/tools/families/ImageCropper").then((m) => m.ImageCropper), { loading: Loading }),
  base: dynamic(() => import("@/components/tools/families/NumberBase").then((m) => m.NumberBase), { loading: Loading }),
  stat: dynamic(() => import("@/components/tools/families/TextStats").then((m) => m.TextStats), { loading: Loading }),
  encoding: dynamic(() => import("@/components/tools/families/EncodingFamily").then((m) => m.EncodingFamily), { loading: Loading }),
  hash: dynamic(() => import("@/components/tools/families/HashFamily").then((m) => m.HashFamily), { loading: Loading }),
  math: dynamic(() => import("@/components/tools/families/MathFamily").then((m) => m.MathFamily), { loading: Loading }),
  date: dynamic(() => import("@/components/tools/families/DateFamily").then((m) => m.DateFamily), { loading: Loading }),
  url: dynamic(() => import("@/components/tools/families/UrlFamily").then((m) => m.UrlFamily), { loading: Loading }),
  data: dynamic(() => import("@/components/tools/families/DataFamily").then((m) => m.DataFamily), { loading: Loading }),
  css: dynamic(() => import("@/components/tools/families/CssFamily").then((m) => m.CssFamily), { loading: Loading }),
  color: dynamic(() => import("@/components/tools/families/ColorFamily").then((m) => m.ColorFamily), { loading: Loading }),
  biz: dynamic(() => import("@/components/tools/families/BizFamily").then((m) => m.BizFamily), { loading: Loading }),
  meta: dynamic(() => import("@/components/tools/families/MetaFamily").then((m) => m.MetaFamily), { loading: Loading }),
  crypto: dynamic(() => import("@/components/tools/families/CryptoFamily").then((m) => m.CryptoFamily), { loading: Loading }),
  social: dynamic(() => import("@/components/tools/families/SocialFamily").then((m) => m.SocialFamily), { loading: Loading }),
  study: dynamic(() => import("@/components/tools/families/StudyFamily").then((m) => m.StudyFamily), { loading: Loading }),
  kitchen: dynamic(() => import("@/components/tools/families/KitchenFamily").then((m) => m.KitchenFamily), { loading: Loading }),
  game: dynamic(() => import("@/components/tools/families/GameFamily").then((m) => m.GameFamily), { loading: Loading }),
  career: dynamic(() => import("@/components/tools/families/CareerFamily").then((m) => m.CareerFamily), { loading: Loading }),
  pdfops: dynamic(() => import("@/components/tools/families/PdfOps").then((m) => m.PdfOps), { loading: Loading }),
  pdfwm: dynamic(() => import("@/components/tools/families/PdfWatermark").then((m) => m.PdfWatermark), { loading: Loading }),
  gemini: dynamic(() => import("@/components/tools/families/GeminiMark").then((m) => m.GeminiMark), { loading: Loading }),
  pdfedit: dynamic(() => import("@/components/tools/families/PdfTextEdit").then((m) => m.PdfTextEdit), { loading: Loading }),
};
