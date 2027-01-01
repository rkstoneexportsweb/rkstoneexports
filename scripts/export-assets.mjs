import { readFile, readdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";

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
