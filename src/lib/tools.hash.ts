import type { Tool } from "./tools";
import type { HashFamilyConfig } from "@/components/tools/families/HashFamily";

const ht = (slug: string, name: string, icon: string, desc: string, keywords: string[], config: HashFamilyConfig): Tool => ({
  slug, name, category: "dev", icon, desc, keywords, family: { type: "hash", config },
});

export const HASH_TOOLS: Tool[] = [
  ht("sha1-hash", "SHA-1 Hash", "S1", "Compute a SHA-1 digest of text.", ["sha1"], { op: "sha1", algo: "SHA-1" }),
  ht("sha256-hash", "SHA-256 Hash", "S2", "Compute a SHA-256 digest of text.", ["sha256"], { op: "sha256", algo: "SHA-256" }),
  ht("sha384-hash", "SHA-384 Hash", "S3", "Compute a SHA-384 digest of text.", ["sha384"], { op: "sha384", algo: "SHA-384" }),
  ht("sha512-hash", "SHA-512 Hash", "S5", "Compute a SHA-512 digest of text.", ["sha512"], { op: "sha512", algo: "SHA-512" }),
  ht("hmac-generator", "HMAC Generator", "Hm", "Sign text with a secret using HMAC-SHA256.", ["hmac", "sign"], { op: "hmac" }),
  ht("crc32-checksum", "CRC32 Checksum", "Cr", "Compute a CRC32 checksum of text.", ["crc32", "checksum"], { op: "crc32" }),
  ht("file-checksum", "File Checksum", "Fc", "SHA-256 digest of any file, computed locally.", ["file hash", "checksum"], { op: "file", algo: "SHA-256" }),
];
