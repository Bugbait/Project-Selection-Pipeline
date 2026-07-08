import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const src = (...parts) => path.join(root, "src", ...parts);
const dist = path.join(root, "dist");

function stripPracticeBlocks(js) {
  return js.replace(/\/\*\s*@practice-start\s*\*\/[\s\S]*?\/\*\s*@practice-end\s*\*\//g, "");
}

function lightMinify(text) {
  return text
    .replace(/^\s*\/\/.*$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const [template, cssRaw, jsRaw] = await Promise.all([
  readFile(src("template.html"), "utf8"),
  readFile(src("styles.css"), "utf8"),
  readFile(src("app.js"), "utf8")
]);

await mkdir(dist, { recursive: true });

for (const tier of ["practice", "client"]) {
  const jsTiered = tier === "client" ? stripPracticeBlocks(jsRaw) : jsRaw;
  const js = lightMinify(jsTiered).replaceAll("__BUILD_TIER__", tier);
  const css = lightMinify(cssRaw);
  const html = template
    .replace("__CSS__", css)
    .replace("__JS__", js)
    .replaceAll("__TIER__", tier);
  await writeFile(path.join(dist, `instrument-${tier}.html`), html, "utf8");
}

console.log("Built dist/instrument-practice.html and dist/instrument-client.html");
