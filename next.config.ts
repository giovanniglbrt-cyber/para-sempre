import type { NextConfig } from "next";

const basePath = process.env.NEXT_PUBLIC_PAGES_BASE_PATH ?? "";
const config: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  turbopack: { root: process.cwd() },
  outputFileTracingRoot: process.cwd(),
  ...(basePath ? { output: "export", basePath, trailingSlash: true, distDir: "out" } : {}),
};

export default config;
