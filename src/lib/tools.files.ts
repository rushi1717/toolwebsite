import type { Tool } from "./tools";
import type { HashFamilyConfig } from "@/components/tools/families/HashFamily";

const ft = (slug: string, name: string, icon: string, desc: string, keywords: string[], config: HashFamilyConfig): Tool => ({
  slug, name, category: "files", icon, desc, keywords, family: { type: "hash", config },
});

export const FILE_TOOLS: Tool[] = [
  ft("file-sha1", "File SHA-1", "F1", "SHA-1 digest of any local file.", ["file sha1"], { op: "file", algo: "SHA-1" }),
  ft("file-sha256", "File SHA-256", "F2", "SHA-256 digest of any local file.", ["file sha256"], { op: "file", algo: "SHA-256" }),
  ft("file-sha384", "File SHA-384", "F3", "SHA-384 digest of any local file.", ["file sha384"], { op: "file", algo: "SHA-384" }),
  ft("file-sha512", "File SHA-512", "F5", "SHA-512 digest of any local file.", ["file sha512"], { op: "file", algo: "SHA-512" }),
];
