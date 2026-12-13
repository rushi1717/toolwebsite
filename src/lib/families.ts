export type FamilyType =
  | "text" | "unit" | "cipher" | "generator" | "image" | "base" | "stat" | "math" | "hash"
  | "date" | "url" | "encoding" | "data" | "css" | "color" | "biz" | "meta" | "crypto"
  | "social" | "study" | "kitchen" | "game" | "career" | "pdfops" | "pdfwm" | "gemini" | "pdfedit" | "imageCrop";

/** Use `type` aliases for configs, never `interface`. */
export interface FamilyRef {
  type: FamilyType;
  config: Record<string, unknown>;
}
