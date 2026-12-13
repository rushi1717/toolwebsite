import type { Tool } from "./tools";
import type { CryptoFamilyConfig } from "@/components/tools/families/CryptoFamily";

const st = (slug: string, name: string, icon: string, desc: string, keywords: string[], config: CryptoFamilyConfig): Tool => ({ slug, name, category: "security", icon, desc, keywords, family: { type: "crypto", config } });

export const SECURITY_TOOLS: Tool[] = [
  st("aes-encrypt-text", "AES Encrypt Text", "Ae", "Password-protected AES-256-GCM message.", ["aes encrypt"], { op: "aes-encrypt" }),
  st("aes-decrypt-text", "AES Decrypt Text", "Ad", "Decrypt an AES-GCM message.", ["aes decrypt"], { op: "aes-decrypt" }),
  st("redact-emails", "Email Redactor", "Re", "Replace email addresses with a placeholder.", ["redact email"], { op: "redact-emails" }),
  st("redact-phone-numbers", "Phone Number Redactor", "Rp", "Mask phone numbers in text.", ["redact phone"], { op: "redact-phones" }),
  st("redact-card-numbers", "Card Number Redactor", "Rc", "Mask card numbers in text.", ["redact card"], { op: "redact-cards" }),
  st("entropy-calculator", "Entropy Calculator", "En", "Bits of randomness in a string.", ["entropy"], { op: "entropy" }),
  st("password-strength", "Password Strength", "Ps", "Estimated strength of a password.", ["password strength"], { op: "strength" }),
  st("secret-hex-generator", "256-bit Hex Secret", "Hx", "32 random bytes as hex.", ["secret hex"], { op: "secret-hex" }),
  st("secret-base64-generator", "256-bit Base64 Secret", "B64", "32 random bytes as Base64.", ["secret base64"], { op: "secret-base64" }),
  st("totp-code-generator", "TOTP Code Generator", "Tot", "Live 2FA codes from a Base32 secret.", ["totp","2fa"], { op: "totp" }),
];
