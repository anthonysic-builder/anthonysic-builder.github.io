import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(rootDir, "_site");

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

const tailwindBin = path.join(
  rootDir,
  "node_modules",
  ".bin",
  process.platform === "win32" ? "tailwindcss.cmd" : "tailwindcss"
);

execFileSync(
  tailwindBin,
  ["-i", path.join(rootDir, "src", "styles.css"), "-o", path.join(outDir, "styles.css"), "--minify"],
  { cwd: rootDir, stdio: "inherit" }
);

cpSync(path.join(rootDir, "images"), path.join(outDir, "images"), { recursive: true });

const htmlPath = path.join(rootDir, "index.html");
let html = readFileSync(htmlPath, "utf-8");

const placeholder = "__CARTO_API_KEY__";
if (!html.includes(placeholder)) {
  throw new Error(`Placeholder ${placeholder} not found in index.html.`);
}

const apiKey = (process.env.CARTO_API_KEY || "").trim();
const allowPlaceholder = process.env.ALLOW_PLACEHOLDER_KEY === "1";

if (!apiKey && !allowPlaceholder) {
  throw new Error(
    "CARTO_API_KEY environment variable is not set. Set CARTO_API_KEY (or ALLOW_PLACEHOLDER_KEY=1 for local preview)."
  );
}

if (apiKey) {
  html = html.replace(placeholder, apiKey);
}

writeFileSync(path.join(outDir, "index.html"), html, "utf-8");
console.log("Built _site successfully.");
