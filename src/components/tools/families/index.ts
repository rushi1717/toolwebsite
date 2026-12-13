// src/components/families/index.ts
import dynamic from "next/dynamic";
import type { ComponentType } from "react";

const Loading = () => null;

export const FAMILY_COMPONENTS: Record<string, ComponentType<{ config: never }>> = {
  text: dynamic(() => import("@/components/tools/families/TextTransform").then((m) => m.TextTransform), { loading: Loading }),
  unit: dynamic(() => import("@/components/tools/families/UnitConvert").then((m) => m.UnitConvert), { loading: Loading }),
  cipher: dynamic(() => import("@/components/tools/families/CipherFamily").then((m) => m.CipherFamily), { loading: Loading }),
};