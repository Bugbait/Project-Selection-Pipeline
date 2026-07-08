import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dist = path.join(root, "dist");
const limit = 1.5 * 1024 * 1024;
let failed = false;

for (const name of ["instrument-practice.html", "instrument-client.html"]) {
  const file = path.join(dist, name);
  const [html, info] = await Promise.all([readFile(file, "utf8"), stat(file)]);
  console.log(`${name}: ${info.size} bytes`);
  if (info.size > limit) {
    console.error(`${name} exceeds 1.5 MB`);
    failed = true;
  }
  const scriptMatch = html.match(/<script>\n([\s\S]*?)\n  <\/script>/);
  if (!scriptMatch) {
    console.error(`${name} does not contain the expected inline script`);
    failed = true;
  } else {
    try {
      new Function(scriptMatch[1]);
    } catch (err) {
      console.error(`${name} inline script does not parse: ${err.message}`);
      failed = true;
    }
  }
  if (html.includes("https://") || html.includes("http://") && name.includes("client")) {
    console.error(`${name} contains a network URL`);
    failed = true;
  }
}

const client = await readFile(path.join(dist, "instrument-client.html"), "utf8");
for (const forbidden of ["localhost:11434", "chat/completions", "Memo polish", "Intake assist"]) {
  if (client.includes(forbidden)) {
    console.error(`client build contains practice-only token: ${forbidden}`);
    failed = true;
  }
}

if (failed) process.exit(1);
console.log("Build checks passed");
