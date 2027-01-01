import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { mkdir } from "node:fs/promises";
import { photo, stones } from "./lib/catalogue";

const config: NextConfig = {
  output: "export",
  devIndicators: false,
  trailingSlash: true,
  images: { unoptimized: true }, // Local assets are pre-sized WebP files.
};

export default async function nextConfig(phase: string) {
  // Generate swatches before Next collects public files, including on a plain next build.
  if (phase === PHASE_PRODUCTION_BUILD) {
    const { default: sharp } = await import("sharp");
    await mkdir("public/thumbs", { recursive: true });
    for (const { colour, available } of stones) {
      for (const finish of available) {
        const source = photo(colour, finish);
        await sharp("public" + source).resize(192, 192, { withoutEnlargement: true })
          .webp({ quality: 80 }).toFile("public" + source.replace("/stone/", "/thumbs/"));
      }
    }
  }
  return config;
}
