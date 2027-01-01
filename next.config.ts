import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export",
  devIndicators: false,
  trailingSlash: true,
  images: { unoptimized: true }, // Local assets are pre-sized WebP files.
};
export default config;
