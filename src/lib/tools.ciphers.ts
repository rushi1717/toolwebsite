import type { Tool } from "./tools";
import type { CipherFamilyConfig } from "@/components/tools/families/CipherFamily";

const ct = (slug: string, name: string, icon: string, desc: string, keywords: string[], config: CipherFamilyConfig): Tool => ({
  slug, name, category: "ciphers", icon, desc, keywords, family: { type: "cipher", config },
});

export const CIPHER_TOOLS: Tool[] = [
  ct("rot13", "ROT13 Converter", "R13", "Shift every letter 13 places, both ways.", ["rot13", "caesar"], { ops: ["rot"], defaultOp: "rot" }),
  ct("rot-n-cipher", "ROT-N Cipher", "Rn", "Shift letters by any amount you choose.", ["caesar", "shift"], { ops: ["rot"] }),
  ct("atbash-cipher", "Atbash Cipher", "Ab", "Swap each letter for its mirror in the alphabet.", ["atbash"], { ops: ["atbash"] }),
  ct("a1z26-cipher", "A1Z26 Cipher", "Az", "Turn letters into numbers and back.", ["a1z26", "numbers"], { ops: ["a1z26"] }),
  ct("morse-code", "Morse Code Translator", "Mo", "Translate text to Morse code and back.", ["morse"], { ops: ["morse"] }),
  ct("binary-text", "Binary to Text Converter", "Bn", "Decode 8-bit binary back into readable text, or encode text as binary.", ["binary to text", "decode binary"], { ops: ["binary"] }),
  ct("hex-text", "Hex to Text Converter", "Hx", "Decode hex bytes back into readable text, or encode text as hex.", ["hex to text", "decode hex"], { ops: ["hex"] }),
  ct("base32-encoder", "Base32 Encoder", "B32", "Encode or decode Base32 text.", ["base32"], { ops: ["base32"] }),
  ct("base58-encoder", "Base58 Encoder", "B58", "Encode or decode Base58 text.", ["base58"], { ops: ["base58"] }),
  ct("vigenere-cipher", "Vigenere Cipher", "Vg", "Encrypt or decrypt with a keyword.", ["vigenere"], { ops: ["vigenere"] }),
  ct("rail-fence-cipher", "Rail Fence Cipher", "Rf", "Encode or decode a rail fence transposition.", ["rail fence"], { ops: ["railfence"] }),
  ct("reverse-cipher", "Reverse Text Cipher", "Rv", "Reverse the text as a simple cipher.", ["reverse"], { ops: ["reverse"] }),
  ct("cipher-toolbox", "Cipher Toolbox", "Cb", "Every classic cipher in one place.", ["cipher", "encode"], { ops: ["rot", "atbash", "a1z26", "morse", "binary", "hex", "base32", "base58", "vigenere", "railfence"] }),
];
