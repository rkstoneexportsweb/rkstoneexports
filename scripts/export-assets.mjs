import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import sharp from "sharp";

// Only small controls use these. The product viewer always uses the original.
await mkdir("out/thumbs", { recursive: true });
for (const file of await readdir("out/stone")) {
  if (!/-(grey|green|chocolate|yellow|black)\.webp$/.test(file)) continue;
  await sharp("out/stone/" + file).resize(192, 192, { withoutEnlargement: true })
    .webp({ quality: 80 }).toFile("out/thumbs/" + file);
}

const assets = {};
for (const dir of ["stone", "projects", "thumbs", "_next/static"]) {
  for (const name of (await readdir("out/" + dir, { recursive: true })).sort()) {
    if (!/\.(webp|woff2|css|js)$/.test(name)) continue;
    const path = "/" + dir + "/" + name.replaceAll("\\", "/");
    const bytes = await readFile("out" + path);
    assets[path] = createHash("sha256").update(bytes).digest("hex").slice(0, 20);
  }
}

const worker = await readFile(new URL("./asset-worker.js", import.meta.url), "utf8");
await writeFile("out/sw.js", "const assets = " + JSON.stringify(assets) + ";\n" + worker);
console.log("Cache manifest created for", Object.keys(assets).length, "static assets.");
