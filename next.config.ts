import type { NextConfig } from "next";

// Fully static site: every page is pre-built into ./out and every tool runs in the browser.
const config: NextConfig = {
  output: "export",
  reactStrictMode: true,
  allowedDevOrigins: ["10.95.165.249"],

};

export default config;
